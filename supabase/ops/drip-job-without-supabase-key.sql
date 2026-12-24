-- Run by hand, AFTER send-drip is deployed with verify_jwt = false.
-- The daily job stops sending a Supabase key at all: send-drip is locked by
-- x-drip-secret, which stays in Vault. The Vault entry ssc_supabase_anon_key is
-- left in place so drip-job-rollback.sql can bring the old job back.
do $$
declare
  job bigint;
begin
  select jobid into strict job from cron.job where jobname = 'ssc-send-drip-daily';
  perform cron.alter_job(job_id := job, command := $job$
select net.http_post(
  url := 'https://jqjfxcbyotfozaspqwfz.supabase.co/functions/v1/send-drip',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'x-drip-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'ssc_drip_secret')
  ),
  body := '{}'::jsonb
);
$job$);
end $$;
