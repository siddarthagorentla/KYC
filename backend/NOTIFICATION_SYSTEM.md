# Notification System Documentation

## Overview

The KYC application uses a multi-channel notification system to keep users informed about their application status via *
*Email** and **SMS**.

## Features

### ✅ Email Notifications (Primary Channel)

- **Gmail SMTP** (Recommended - Free, unlimited)
- **SendGrid API** (Alternative - requires API key)
- **Simulation Mode** (Development - no real emails sent)

### 📱 SMS Notifications (Secondary Channel)

- **Twilio API** (Paid service with trial limits)
- **Graceful Degradation** - Application continues even if SMS fails
- **Quota Management** - Automatic detection and handling of daily limits

## Configuration

### Environment Variables

```env
# Email Configuration (Gmail - RECOMMENDED)
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-digit-app-password

# Email Configuration (SendGrid - Alternative)
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxx
FROM_EMAIL=kyc@yourdomain.com
FROM_NAME=SecureBank KYC

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1234567890

# Application URL (for links in notifications)
FRONTEND_URL=http://localhost:3000
```

## SMS Quota Management

### Twilio Trial Account Limitations

- **Daily Limit**: 50 messages per day
- **Error Code**: 63038 (when quota exceeded)
- **Status Code**: 429 (Too Many Requests)

### Automatic Handling

The system automatically handles SMS quota limits:

1. **First Quota Exceeded Event**
   ```
   ⚠️  Twilio SMS quota limit reached (50 messages/day for trial accounts)
   💡 Tip: Upgrade your Twilio account or use email notifications only
   ```

2. **Subsequent Attempts**
   ```
   ⏸️  SMS quota exceeded - skipping SMS to: +1234567890
   ```

3. **Auto-Reset Check**
    - System checks every hour if quota is reset
    - Automatically resumes SMS sending when available
   ```
   📱 [SMS] Quota reset check: Quota has been reset. Will resume sending SMS notifications.
   ```

### Behavior

- ✅ Application submission continues normally
- ✅ Email notifications still sent
- ⚠️ SMS notifications silently skipped
- 🔄 No repeated API calls to Twilio when quota exceeded

## Notification Templates

### 1. Application Submitted

**Trigger**: User submits KYC application
**Channels**: Email + SMS
**Content**: Confirmation with Application ID and next steps

### 2. Application Approved

**Trigger**: AI assessment results in "approved" status
**Channels**: Email + SMS
**Content**: Congratulations message with dashboard link

### 3. Application Pending Review

**Trigger**: AI assessment results in "pending_review" status
**Channels**: Email + SMS
**Content**: Manual review notification with timeline

### 4. Application Rejected

**Trigger**: AI assessment results in "rejected" status
**Channels**: Email + SMS
**Content**: Rejection reason and reapplication instructions

### 5. Additional Documents Required

**Trigger**: Admin requests more documents
**Channels**: Email + SMS
**Content**: List of required documents and upload link

## Error Handling

### Email Errors

```typescript
try {
    await gmailTransporter.sendMail(...);
    console.log('✅ Email sent via Gmail');
    return true;
} catch (error) {
    console.error('❌ Gmail sending failed:', error);
    return false;
}
```

### SMS Errors

```typescript
try {
    await twilioClient.messages.create(...);
    console.log('✅ SMS sent successfully');
    return true;
} catch (error) {
    if (error.code === 63038) {
        console.log('⚠️  Twilio SMS quota limit reached');
        smsQuotaExceeded = true;
        return false;
    }
    console.error('❌ SMS sending failed:', error.message);
    return false;
}
```

### Graceful Degradation

```typescript
try {
    const result = await notificationService.notifyApplicationApproved(...);
    if (result.email) console.log('📧 Email sent');
    if (result.sms) console.log('📱 SMS sent');
} catch (error) {
    // Application continues even if notifications fail
    console.error('⚠️  Notification error (application still saved):', error);
}
```

## Upgrading Twilio Account

To remove SMS limitations:

1. **Upgrade to Paid Account**
    - Visit: https://www.twilio.com/console/billing
    - Add payment method
    - Remove trial limitations

2. **Benefits**
    - Unlimited daily messages (pay per message)
    - No quota errors
    - Full API access

3. **Cost**
    - ~$0.0075 per SMS (varies by country)
    - ~$1-2/month for phone number

## Testing

### Local Development

```bash
# Use simulation mode (no real emails/SMS sent)
# Just remove or comment out credentials in .env
```

### Production

```bash
# Set up Gmail App Password
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx

# Optional: Add Twilio for SMS
TWILIO_ACCOUNT_SID=ACxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxx
TWILIO_PHONE_NUMBER=+1234567890
```

## Monitoring

### Console Output

```
✅ Gmail transporter initialized
✅ Email sent via Gmail to user@example.com (Template: applicationSubmitted)
📧 Submission notification email sent to user@example.com
⏸️  SMS quota exceeded - skipping SMS to: +1234567890
✅ Application saved successfully
```

### Return Values

```typescript
const result = await notificationService.sendNotification(...);
// result = { email: true, sms: false }
```

## Best Practices

1. **Always use Email as primary channel** - More reliable and free
2. **SMS as secondary/optional** - Nice to have, not critical
3. **Never fail application submission** if notifications fail
4. **Log all notification attempts** for debugging
5. **Monitor Twilio quota** in production environments
6. **Consider upgrading Twilio** for production use

## Troubleshooting

### Email Not Sending

1. Check Gmail App Password is correct (16 digits)
2. Verify 2FA is enabled on Gmail account
3. Check console for error messages
4. Test SMTP connection manually

### SMS Not Sending

1. Verify Twilio credentials in .env
2. Check Twilio phone number is verified
3. For trial accounts: verify recipient phone numbers
4. Check if quota is exceeded (50/day for trial)
5. Upgrade to paid account if needed

### Quota Exceeded

1. **Option 1**: Upgrade Twilio account (recommended for production)
2. **Option 2**: Use email-only notifications
3. **Option 3**: Wait 24 hours for quota reset
4. **Option 4**: Implement SMS batching/prioritization

## Architecture

```
┌─────────────────────────────────────────┐
│     Notification Service                │
│                                         │
│  ┌──────────────┐  ┌─────────────┐    │
│  │ Email        │  │ SMS         │    │
│  │ - Gmail ✓    │  │ - Twilio    │    │
│  │ - SendGrid   │  │ - Quota Mgmt│    │
│  │ - Simulation │  │ - Graceful  │    │
│  └──────────────┘  └─────────────┘    │
│                                         │
│  ┌──────────────────────────────────┐  │
│  │ Templates                        │  │
│  │ - HTML Email                     │  │
│  │ - Plain Text                     │  │
│  │ - SMS Messages                   │  │
│  └──────────────────────────────────┘  │
└─────────────────────────────────────────┘
              │
              ▼
      ┌───────────────┐
      │ Controllers   │
      │ - Gemini      │
      │ - Admin       │
      └───────────────┘
```

## Future Enhancements

- [ ] Email template customization UI
- [ ] SMS template editor
- [ ] Notification preferences per user
- [ ] Delivery status tracking
- [ ] Retry logic for failed notifications
- [ ] WhatsApp integration
- [ ] Push notifications
- [ ] Notification queue with priority
- [ ] A/B testing for templates
- [ ] Analytics dashboard

## Support

For issues related to:

- **Email**: Check Gmail/SendGrid documentation
- **SMS**: Visit Twilio support or documentation
- **Application**: Create an issue in the project repository
