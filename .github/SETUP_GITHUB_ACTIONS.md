# Setting Up GitHub Actions for Quote Follow-ups

This guide will help you set up automated quote follow-ups using GitHub Actions.

## Prerequisites

You need:
1. Your Supabase project URL
2. Your Supabase Service Role Key (from Supabase Dashboard → Settings → API)
3. Admin access to your GitHub repository

## Step 1: Add Secrets to GitHub

1. Go to your GitHub repository
2. Click on **Settings** (top menu)
3. In the left sidebar, click **Secrets and variables** → **Actions**
4. Click **New repository secret**

Add these two secrets:

### Secret 1: VITE_SUPABASE_URL
- Name: `VITE_SUPABASE_URL`
- Value: Your Supabase project URL (e.g., `https://xxxxx.supabase.co`)

### Secret 2: SUPABASE_SERVICE_ROLE_KEY
- Name: `SUPABASE_SERVICE_ROLE_KEY`
- Value: Your Supabase Service Role Key (found in Supabase Dashboard → Settings → API)

⚠️ **Important**: Use the **Service Role Key**, NOT the anon/public key. The service role key bypasses RLS and should never be exposed in your frontend code.

## Step 2: Enable GitHub Actions

1. Go to your repository on GitHub
2. Click the **Actions** tab
3. If prompted, click **"I understand my workflows, go ahead and enable them"**

## Step 3: Verify the Workflow

1. Go to the **Actions** tab
2. You should see a workflow called "Process Quote Follow-ups"
3. Click on it to view the workflow

## Step 4: Test the Workflow Manually

Before waiting for the automatic schedule:

1. In the **Actions** tab, click on "Process Quote Follow-ups"
2. Click the **"Run workflow"** dropdown button
3. Click **"Run workflow"** (green button)
4. Wait a few seconds and refresh - you should see a new workflow run

If it succeeds with a green checkmark ✅, you're all set!

## How It Works

- **Automatic**: Runs every hour at the top of the hour (e.g., 1:00, 2:00, 3:00)
- **Manual**: You can also trigger it manually anytime from the Actions tab
- **What it does**:
  - Checks all active follow-up rules
  - Finds quotes that need follow-ups based on the rules
  - Sends personalized emails to customers
  - Logs the follow-ups to prevent duplicates

## Monitoring

To see if follow-ups are being sent:

1. Check the **Actions** tab for workflow runs
2. In your admin panel, go to **Marketing** → **Quote Follow-ups**
3. Check the statistics showing total sent and delivery rate

## Troubleshooting

### Workflow fails with "unauthorized"
- Check that your `SUPABASE_SERVICE_ROLE_KEY` secret is correct
- Make sure you're using the Service Role Key, not the anon key

### Workflow fails with "URL not found"
- Check that your `VITE_SUPABASE_URL` is correct
- Ensure it doesn't have a trailing slash

### No emails being sent
- Check that you have active follow-up rules in the admin panel
- Verify that you have quotes with status "sent" and appropriate timestamps
- Make sure RESEND_API_KEY is configured in your Supabase project

## Adjusting the Schedule

To change how often the workflow runs, edit `.github/workflows/quote-followups.yml`:

```yaml
schedule:
  - cron: '0 * * * *'  # Every hour
  # - cron: '0 */2 * * *'  # Every 2 hours
  # - cron: '0 9,17 * * *'  # At 9 AM and 5 PM daily
  # - cron: '0 9 * * 1-5'  # At 9 AM on weekdays only
```

Use [crontab.guru](https://crontab.guru/) to help create cron schedules.

## Cost Considerations

GitHub Actions provides:
- **Free tier**: 2,000 minutes/month for private repos
- This workflow uses ~1 minute per run
- Running hourly = ~720 runs/month = ~720 minutes/month
- Well within the free tier!

## Next Steps

Once your workflow is running successfully:
1. Monitor the first few runs to ensure emails are being sent
2. Check customer responses to see if the timing is effective
3. Adjust follow-up rules and timing based on results
4. Create additional custom follow-up rules as needed
