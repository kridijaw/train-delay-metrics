-- Used by the web charts only; the CLI has no caller.
SELECT strftime(arrival_planned_time, '%Y-%m')                               AS month,
       COUNT(*) FILTER (WHERE is_canceled = FALSE)                              AS total_trips,
       COUNT(*) FILTER (WHERE is_canceled = FALSE AND delay_in_min >= {{threshold}}) AS delayed_trips
FROM base
GROUP BY month
ORDER BY month
