# 📱 Twilio SMS Setup Guide for OTP Verification

This guide will help you set up Twilio to send real SMS messages for OTP verification.

---

## 🚀 Quick Start

### **Option 1: Demo Mode (No Setup Required)**

The application works out of the box without Twilio. OTP codes will be logged to the console for testing.

### **Option 2: Production Mode (Real SMS)**

Follow the steps below to enable real SMS sending via Twilio.

---

## 📋 Step-by-Step Twilio Setup

### **Step 1: Create Twilio Account**

1. Go to: https://www.twilio.com/try-twilio
2. Click **"Sign up"**
3. Fill in your details:
    - Email
    - Password
    - First Name
    - Last Name
4. Verify your email address
5. **You'll get $15.50 in free trial credits!** (Enough for 500+ SMS)

---

### **Step 2: Get Your Twilio Phone Number**

1. Log in to Twilio Console: https://console.twilio.com/
2. Click **"Get a Trial Number"**
3. Twilio will assign you a free phone number
4. Click **"Choose this Number"**
5. **Copy and save this number** (e.g., `+15551234567`)

---

### **Step 3: Get Your Twilio Credentials**

1. Go to Twilio Console: https://console.twilio.com/
2. Find the **"Account Info"** section on the dashboard
3. You'll see three important values:
    - **Account SID** (starts with `AC...`)
    - **Auth Token** (click to reveal)
    - **Phone Number** (from Step 2)

**Example:**

```
Account SID: AC1234567890abcdef1234567890abcdef
Auth Token: 1234567890abcdef1234567890abcdef
Phone Number: +15551234567
```

---

### **Step 4: Add Credentials to Your Project**

1. Navigate to `backend` folder
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. Open `.env` file and add your Twilio credentials:

```env
# Twilio SMS Configuration
TWILIO_ACCOUNT_SID=AC1234567890abcdef1234567890abcdef
TWILIO_AUTH_TOKEN=1234567890abcdef1234567890abcdef
TWILIO_PHONE_NUMBER=+15551234567
```

**⚠️ Important:** Replace with your actual Twilio credentials!

---

### **Step 5: Verify Phone Numbers (Trial Account)**

**Trial accounts can only send SMS to verified phone numbers.**

1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified
2. Click **"Add a new number"**
3. Enter your phone number (with country code)
4. Enter the verification code sent to your phone
5. Repeat for any phone numbers you want to test with

**Example verified numbers:**

- Your personal phone
- Your test phone
- Your team members' phones

---

### **Step 6: Test the Integration**

1. Start your backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. You should see:
   ```
   ✅ Twilio SMS service initialized
   🚀 Backend server is running at http://localhost:8000
   ```

3. Start your frontend:
   ```bash
   cd frontend
   npm run dev
   ```

4. Go through the KYC flow and enter a **verified phone number**

5. You should receive an actual SMS with the OTP code!

---

## 💰 Pricing & Limits

### **Trial Account:**

- ✅ $15.50 free credit
- ✅ ~500 SMS messages
- ⚠️ Can only send to verified numbers
- ⚠️ Messages include "Sent from a Twilio trial account"

### **Paid Account:**

- ✅ No "trial account" message
- ✅ Send to any phone number
- ✅ ~$0.0079 per SMS (less than 1 cent)
- ✅ Higher rate limits

**Cost Examples:**

- 1,000 SMS = $7.90
- 10,000 SMS = $79.00
- 100,000 SMS = $790.00

---

## 🔧 Troubleshooting

### **Problem: "Twilio not configured" message**

**Solution:** Check that all three environment variables are set:

```bash
echo $TWILIO_ACCOUNT_SID
echo $TWILIO_AUTH_TOKEN
echo $TWILIO_PHONE_NUMBER
```

If empty, add them to `.env` file and restart the server.

---

### **Problem: "Unable to create record"**

**Possible causes:**

1. **Phone number not verified** (trial account)
    - Solution: Verify the number at https://console.twilio.com/us1/develop/phone-numbers/manage/verified

2. **Invalid phone number format**
    - Solution: Use international format: `+1234567890`
    - Include country code: `+1` (US), `+44` (UK), `+91` (India), etc.

3. **Insufficient balance**
    - Solution: Add credits to your Twilio account

---

### **Problem: SMS not received**

**Check these:**

1. ✅ Phone number is in international format (`+1234567890`)
2. ✅ Phone number is verified (trial accounts)
3. ✅ Twilio credentials are correct
4. ✅ You have sufficient Twilio balance
5. ✅ Check spam/junk folder on your phone
6. ✅ Check Twilio logs: https://console.twilio.com/us1/monitor/logs/sms

---

### **Problem: "Error 21211: Invalid To Number"**

**Solution:** Make sure the phone number:

- Includes country code: `+1234567890`
- Is in E.164 format: `+[country code][number]`
- Doesn't have spaces, dashes, or parentheses

**Examples:**

- ✅ Correct: `+12025551234`
- ❌ Wrong: `(202) 555-1234`
- ❌ Wrong: `202-555-1234`
- ❌ Wrong: `2025551234` (missing +1)

---

## 🌍 International Phone Numbers

### **Country Code Examples:**

| Country | Code | Example |
|---------|------|---------|
| USA | +1 | +12025551234 |
| UK | +44 | +447911123456 |
| India | +91 | +919876543210 |
| Canada | +1 | +14165551234 |
| Australia | +61 | +61412345678 |
| Germany | +49 | +491701234567 |

---

## 📊 Monitoring & Logs

### **View SMS Logs:**

1. Go to: https://console.twilio.com/us1/monitor/logs/sms
2. See all sent messages with:
    - Status (delivered, failed, etc.)
    - Timestamps
    - Error codes (if any)
    - Cost per message

### **View Usage:**

1. Go to: https://console.twilio.com/us1/billing/usage
2. Monitor your SMS usage and costs

---

## 🚀 Upgrade to Paid Account

When you're ready for production:

1. Go to: https://console.twilio.com/us1/billing
2. Click **"Upgrade"**
3. Add a credit card
4. Add funds ($20+ recommended)
5. Remove trial limitations:
    - No more "trial account" message in SMS
    - Send to any phone number
    - Higher rate limits

---

## 🔒 Security Best Practices

1. ✅ **Never commit `.env` file** to Git
2. ✅ **Use environment variables** for credentials
3. ✅ **Rotate Auth Token** regularly
4. ✅ **Enable two-factor authentication** on Twilio account
5. ✅ **Monitor usage** to detect unauthorized access
6. ✅ **Set up usage alerts** in Twilio console

---

## 🆘 Need Help?

### **Twilio Support:**

- Documentation: https://www.twilio.com/docs/sms
- Support: https://support.twilio.com/
- Community: https://www.twilio.com/community

### **Our Application:**

- Check backend console logs for detailed errors
- OTP codes are logged in demo mode for testing
- Ensure phone numbers are in correct format

---

## ✅ Verification Checklist

Before going to production:

- [ ] Twilio account created
- [ ] Phone number obtained
- [ ] Credentials added to `.env` file
- [ ] Test SMS sent successfully
- [ ] Phone numbers verified (trial) or account upgraded (production)
- [ ] Error handling tested
- [ ] Rate limits understood
- [ ] Monitoring set up
- [ ] Budget alerts configured
- [ ] `.env` file added to `.gitignore`

---

## 🎉 Success!

Once configured, your users will receive real SMS messages with OTP codes for phone verification!

**Test it now:** Run the application and go through the KYC flow with a verified phone number.
