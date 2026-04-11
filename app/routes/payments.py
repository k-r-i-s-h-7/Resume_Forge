from pydantic import BaseModel
from app.middleware import rate_limiter_dependency
from fastapi import Depends, HTTPException, Request, APIRouter
from fastapi.responses import JSONResponse
import time
# from app.utils import razorpay_client
import razorpay
from app.config import config, get_logger,setup_logging

logger = get_logger(__name__)


razorpay_client = razorpay.Client(auth=(config.RAZORPAY_KEY_ID, config.RAZORPAY_KEY_SECRET))
razorpay_client.set_app_details({"title": "InterviewApp", "version": "1.0"})


router = APIRouter(tags=["razorpay"])
class CreateOrderRequest(BaseModel):
    plan_id: str  # e.g., "pro_monthly", "pro_yearly"
    receipt: str = None

@router.post("/razorpay/create-order")
async def create_razorpay_order(
    request: CreateOrderRequest,
    resp: dict = Depends(rate_limiter_dependency)
):
    """
    Create a Razorpay order for payment processing
    """
    try:
        user = resp["user"]
        user_id = user["sub"]
        
        # Look up plan information
        plan_info = config.PRICING_PLANS.get(request.plan_id)
        if not plan_info:
            logger.error(f"Invalid plan_id requested: {request.plan_id}")
            raise HTTPException(status_code=400, detail="Invalid plan selected")
            
        # Generate unique receipt ID (max 40 chars)
        short_id = user_id.split('-')[0] if '-' in user_id else user_id[:8]
        receipt_id = request.receipt or f"rcpt_{short_id}_{int(time.time())}"
        
        # Create order data
        order_data = {
            "amount": plan_info["amount"],
            "currency": plan_info["currency"],
            "receipt": receipt_id,
            "notes": {
                "user_id": user_id,
                "plan_id": request.plan_id
            }
        }
        
        # Create order via Razorpay
        order = razorpay_client.order.create(data=order_data)
        
        logger.info(f"Razorpay order created for plan {request.plan_id}: {order['id']}")
        
        return JSONResponse({
            "success": True,
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "key_id": config.RAZORPAY_KEY_ID
        })
        
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Error creating Razorpay order: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create order: {str(e)}")


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    plan_id: str

@router.post("/razorpay/verify-payment")
async def verify_razorpay_payment(
    request: VerifyPaymentRequest,
    resp: dict = Depends(rate_limiter_dependency)
):
    """
    Verify the payment signature and activate subscription
    """
    try:
        user = resp["user"]
        user_id = user["sub"]
        
        # Prepare verification parameters
        params_dict = {
            'razorpay_order_id': request.razorpay_order_id,
            'razorpay_payment_id': request.razorpay_payment_id,
            'razorpay_signature': request.razorpay_signature
        }
        
        # Verify signature
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        # Fetch payment details
        payment = razorpay_client.payment.fetch(request.razorpay_payment_id)
        
        logger.info(f"Payment verified: {request.razorpay_payment_id}")
        
        # Activate subscription in database
        from app.database.User import activate_user_subscription
        success = await activate_user_subscription(
            user_id, 
            request.plan_id, 
            {
                "razorpay_payment_id": request.razorpay_payment_id,
                "razorpay_order_id": request.razorpay_order_id
            }
        )
        
        if not success:
            logger.error(f"Failed to activate subscription in DB for user {user_id}")
            # We don't raise 500 here because the payment IS verified, 
            # we just failed the DB update (which will be retried by webhook)
        
        return JSONResponse({
            "success": True,
            "message": "Payment verified and subscription activated",
            "payment_id": request.razorpay_payment_id,
            "order_id": request.razorpay_order_id,
            "amount": payment["amount"],
            "status": payment["status"]
        })
        
    except razorpay.errors.SignatureVerificationError:
        logger.error("Invalid payment signature")
        raise HTTPException(status_code=400, detail="Invalid payment signature")
    except Exception as e:
        logger.exception(f"Error verifying payment: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Payment verification failed: {str(e)}")


@router.post("/razorpay/webhook")
async def razorpay_webhook(request: Request):
    """
    Webhook endpoint to receive payment events from Razorpay
    This handles late authorized payments and other events
    """
    try:
        # Get webhook body and signature
        webhook_body = await request.body()
        webhook_signature = request.headers.get('X-Razorpay-Signature')
        
        if not webhook_signature:
            raise HTTPException(status_code=400, detail="Missing webhook signature")
        
        # Verify webhook signature
        try:
            razorpay_client.utility.verify_webhook_signature(
                webhook_body.decode('utf-8'),
                webhook_signature,
                config.RAZORPAY_WEBHOOK_SECRET
            )
        except razorpay.errors.SignatureVerificationError:
            logger.error("Invalid webhook signature")
            raise HTTPException(status_code=400, detail="Invalid webhook signature")
        
        # Parse webhook payload
        webhook_data = await request.json()
        event = webhook_data.get('event')
        payload = webhook_data.get('payload')
        
        logger.info(f"Received webhook event: {event}")
        
        # Handle different events
        if event == 'payment.captured':
            payment_entity = payload.get('payment', {}).get('entity', {})
            payment_id = payment_entity.get('id')
            order_id = payment_entity.get('order_id')
            notes = payment_entity.get('notes', {})
            user_id = notes.get('user_id')
            plan_id = notes.get('plan_id')
            
            logger.info(f"Payment captured via webhook: {payment_id} for user {user_id}")
            
            if user_id and plan_id:
                from app.database.User import activate_user_subscription
                await activate_user_subscription(
                    user_id, 
                    plan_id, 
                    {
                        "razorpay_payment_id": payment_id,
                        "razorpay_order_id": order_id
                    }
                )
            else:
                logger.warning(f"Missing user_id or plan_id in webhook notes for payment {payment_id}")
        
        elif event == 'payment.failed':
            payment_entity = payload.get('payment', {}).get('entity', {})
            payment_id = payment_entity.get('id')
            logger.warning(f"Payment failed recorded via webhook: {payment_id}")
        
        return JSONResponse({"status": "ok"})
        
    except Exception as e:
        logger.exception(f"Webhook processing error: {str(e)}")
        return JSONResponse({"status": "error", "message": str(e)}, status_code=500)

