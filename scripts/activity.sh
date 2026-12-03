#!/bin/sh
# Regenerates src/data/activity.json from the repositories checked out next to this one.
# Edit the list when a project starts or ends.
cd "$(dirname "$0")/.." && node scripts/build-activity.mjs \
  "GiftEase Web=../ZentelAI/gifteaseweb" \
  "BOKRP Mission Control=../BarkleyOKRP/mission-control" \
  "Latch=../ZentelAI/latch" \
  "Estimator Tool=../BarkleyOKRP_New/estimator-tool-nextjs" \
  "Zentellium Field=../ZentelAI/field" \
  "GiftEase Node-RED flows=../ZentelAI/gf-nr-flows" \
  "Commons Desktop=../ZentelAI/commons-desktop" \
  "Tasker=../ZentelAI/tasker" \
  "Zentel Benefits=../ZentelAI/zentel_benefits" \
  "BookZ=../ZentelAI/bookz"
