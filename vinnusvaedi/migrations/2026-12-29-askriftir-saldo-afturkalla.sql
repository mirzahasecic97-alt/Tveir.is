-- ==========================================================================
-- Afturköllun á 2026-12-29-askriftir-saldo.sql
-- Eyðir töflunum askriftir og saldo_yfirlit (reglur og gikkir fara með).
-- ATH: gögnin í þeim hverfa. Má keyra aftur.
-- ==========================================================================
drop table if exists askriftir;
drop table if exists saldo_yfirlit;
notify pgrst, 'reload schema';
