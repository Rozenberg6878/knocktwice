# Knock Twice service cards

Makes the four 1200×1200 service cards (outdoor cameras, video doorbells, wireless alarms, whole-home package).

1. Put real photos in `photos/`, named `cameras.jpg`, `doorbell.jpg`, `alarm.jpg`, `bundle.jpg` (any you have; .png/.webp also work). Landscape, at least 1600px wide. The top of each card shows the middle of the photo.
2. From this folder, run:

```bash
node svc.mjs "$PWD" "$PWD/.." "$PWD/photos"
```

Cards without a photo use the drawn scene. Prices and wording are in `CARDS` in `svc.html`; keep them in step with `src/config/pricing.ts` on the website.

Use only photos you took or have the rights to. Don't caption stock photos as your own installs.
