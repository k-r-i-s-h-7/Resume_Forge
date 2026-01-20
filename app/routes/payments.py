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
    amount: int  # Amount in paise (e.g., 50000 = ₹500)
    currency: str = "INR"
    receipt: str = None

@router.post("/razorpay/create-order")
async def create_razorpay_order(
    request: CreateOrderRequest,
    resp: dict = Depends(rate_limiter_dependency)
):
    """
    Create a Razorpay order for payment processing
    Amount should be in paise (smallest currency unit)
    """
    try:
        user = resp["user"]
        user_id = user["sub"]
        
        # Generate unique receipt ID
        receipt_id = request.receipt or f"receipt_{user_id}_{int(time.time())}"
        
        # Create order data
        order_data = {
            "amount": request.amount,  # Amount in paise
            "currency": request.currency,
            "receipt": receipt_id,
            "notes": {
                "user_id": user_id
            }
        }
        
        # Create order via Razorpay
        order = razorpay_client.order.create(data=order_data)
        
        logger.info(f"Razorpay order created: {order['id']}")
        
        return JSONResponse({
            "success": True,
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "key_id": config.RAZORPAY_KEY_ID  # Frontend needs this
        })
        
    except Exception as e:
        logger.exception(f"Error creating Razorpay order: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create order: {str(e)}")


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

@router.post("/razorpay/verify-payment")
async def verify_razorpay_payment(
    request: VerifyPaymentRequest,
    resp: dict = Depends(rate_limiter_dependency)
):
    """
    Verify the payment signature to ensure authenticity
    This is a mandatory security step
    """
    try:
        user = resp["user"]
        
        # Prepare verification parameters
        params_dict = {
            'razorpay_order_id': request.razorpay_order_id,
            'razorpay_payment_id': request.razorpay_payment_id,
            'razorpay_signature': request.razorpay_signature
        }
        
        # Verify signature using Razorpay utility
        # This will raise SignatureVerificationError if invalid
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        # Fetch payment details to get actual amount and status
        payment = razorpay_client.payment.fetch(request.razorpay_payment_id)
        
        logger.info(f"Payment verified successfully: {request.razorpay_payment_id}")
        logger.info(f"Payment details: {payment}")
        
        # TODO: Update your database with payment details
        # Example: Update user subscription, add credits, etc.
        # await update_user_subscription(user["sub"], payment)
        
        return JSONResponse({
            "success": True,
            "message": "Payment verified successfully",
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
        if event == 'payment.authorized':
            payment_entity = payload.get('payment', {}).get('entity', {})
            payment_id = payment_entity.get('id')
            order_id = payment_entity.get('order_id')
            amount = payment_entity.get('amount')
            
            logger.info(f"Payment authorized: {payment_id}, Order: {order_id}, Amount: {amount}")
            
            # TODO: Capture the payment if auto-capture is not enabled
            # razorpay_client.payment.capture(payment_id, amount)
            
            # TODO: Update your database
            
        elif event == 'payment.captured':
            payment_entity = payload.get('payment', {}).get('entity', {})
            payment_id = payment_entity.get('id')
            
            logger.info(f"Payment captured: {payment_id}")
            
            # TODO: Update your database - mark payment as successful
            # TODO: Activate user subscription, add credits, etc.
            
        elif event == 'payment.failed':
            payment_entity = payload.get('payment', {}).get('entity', {})
            payment_id = payment_entity.get('id')
            
            logger.info(f"Payment failed: {payment_id}")
            
            # TODO: Notify user about failed payment
        
        return JSONResponse({"status": "ok"})
        
    except Exception as e:
        logger.exception(f"Webhook processing error: {str(e)}")
        return JSONResponse({"status": "error", "message": str(e)}, status_code=500)

