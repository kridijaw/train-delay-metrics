-- Used by the web charts only; the CLI has no caller.
SELECT delay_in_min, COUNT(*) AS trips
FROM base
WHERE is_canceled = FALSE
GROUP BY delay_in_min
ORDER BY delay_in_min
