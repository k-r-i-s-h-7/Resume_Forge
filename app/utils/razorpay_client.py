# app/razorpay_client.py
import razorpay
from app.config import config

razorpay_client = razorpay.Client(auth=(config.RAZORPAY_KEY_ID, config.RAZORPAY_KEY_SECRET))
razorpay_client.set_app_details({"title": "InterviewApp", "version": "1.0"})
