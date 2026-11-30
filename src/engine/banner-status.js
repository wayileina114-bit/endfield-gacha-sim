'use strict';

function bannerStatus(banner, now = new Date()) {
  if (!banner.start || (!banner.end && !banner.endByBannerCount)) return 'permanent';
  const start = new Date(banner.start + 'T12:00:00+08:00');
  if (now < start) return 'upcoming';
  // 未公布日历结束日的活动不能标成常驻，也不能推断一直开放。
  if (!banner.end) return 'open_ended';
  const end = new Date(banner.end + 'T' + (banner.endTime || '23:59:59') + '+08:00');
  return now > end ? 'ended' : 'active';
}

module.exports = { bannerStatus };
