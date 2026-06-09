import os
from twilio.rest import Client

def send_whatsapp_alert(shipment_id: str, message_body: str):
    """
    Sends a WhatsApp message using Twilio.
    If Twilio is not fully configured, it prints to the console instead.
    """
    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    from_num = os.getenv("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886")
    to_num = os.getenv("TWILIO_TO_NUMBER")

    if not account_sid or not auth_token or not to_num:
        print(f"⚠️ [WhatsApp Simulation] To: {to_num or 'Not Configured'} | Message: {message_body}")
        return False

    try:
        client = Client(account_sid, auth_token)
        message = client.messages.create(
            from_=from_num,
            body=f"🚛 *FlowPilot Alert - {shipment_id}*\n\n{message_body}",
            to=f"whatsapp:{to_num}" if not to_num.startswith('whatsapp:') else to_num
        )
        print(f"✅ WhatsApp sent successfully! SID: {message.sid}")
        return True
    except Exception as e:
        print(f"❌ Failed to send WhatsApp: {e}")
        return False
