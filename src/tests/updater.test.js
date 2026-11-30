'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseArticleLines, stableBannerId, sync } = require('../updater');
const { getData } = require('../engine/dataloader');

test('官网新版角色公告：分行 UP、六星池与维护结束时间', () => {
  const frags = parseArticleLines('「锻砧、行囊与蜜糖」特许寻访说明', [
    '<p>· 开放时间：「穿越甚大蘑境与你相逢」版本更新后 - 2026/12/23 11:59（服务器时间）</p>',
    '<p>· 「锻砧、行囊与蜜糖」特许寻访中，概率提升的6星干员为〖小刻〗。</p>',
    '<p>· 「锻砧、行囊与蜜糖」特许寻访中，全部可能出现的6星干员包括：小刻/明河/祀/余烬/黎风/艾尔黛拉/别礼/骏卫。</p>'
  ].join(''));
  assert.deepEqual(frags[0], { t: 'open', start: null, end: '2026-12-23', verName: '穿越甚大蘑境与你相逢', endByBannerCount: false });
  assert.equal(frags[1].up6, '小刻');
  assert.equal(frags[2].pool6.length, 8);
});

test('官网新版武器公告：分行名单与按寻访期数结束', () => {
  const frags = parseArticleLines('「恣游申领」限时特卖说明', [
    '<p>· 开放时间：「穿越甚大蘑境与你相逢」版本更新后开启，于3次「特许寻访」后结束（从「锻砧、行囊与蜜糖」起计算）</p>',
    '<p>· 「恣游申领」中，概率提升的6星武器为〖甜美交易（长柄武器）〗。</p>',
    '<p>· 「恣游申领」中，全部可能出现的6星武器包括：甜美交易（长柄武器）/扶摇（单手剑）。</p>'
  ].join(''));
  assert.equal(frags[0].endByBannerCount, true);
  assert.equal(frags[0].end, null);
  assert.equal(frags[1].up6, '甜美交易');
  assert.deepEqual(frags[2].pool6, [{ name: '甜美交易', type: '长柄武器' }, { name: '扶摇', type: '单手剑' }]);
});

test('官网旧版合写解析保留，编号重构不会误入普通卡池', () => {
  const old = parseArticleLines('「临渊望北」特许寻访说明', '<p>寻访说明：「临渊望北」特许寻访中，6星干员【诀】获取概率提升，全部可能出现的6星干员包括：诀/余烬/黎风。</p>');
  assert.deepEqual(old[0].pool6, ['诀', '余烬', '黎风']);
  const rerun = '<p>「飘行申领」中，概率提升的6星武器为〖使命必达（施术单元）〗。</p>';
  assert.deepEqual(parseArticleLines('「致每一个飘游之愿」重构寻访1与「飘行申领」重构申领1开放', rerun), []);
  assert.deepEqual(parseArticleLines('「穿越甚大蘑境与你相逢」版本更新说明', '<p>申领说明：「飘行申领」重构申领1中，概率提升的6星武器为〖使命必达（施术单元）〗。</p>'), []);
});

test('缓存已有 ID 保留；同一新卡池 ID 不随刷新顺序或卡池数变化', () => {
  const key = stableBannerId('wx', '恣游申领', [], []);
  assert.match(key, /^wx[a-f0-9]{20}$/);
  assert.equal(stableBannerId('wx', '恣游申领', [], [{ name: '别的池', id: 'wx23' }]), key);
  assert.equal(stableBannerId('wx', '恣游申领', [], [{ name: '恣游申领', id: 'wx18' }]), 'wx18');
  assert.equal(stableBannerId('wx', '恣游申领', [{ name: '恣游申领', id: 'w17' }], []), 'w17');
});

test('1.7 内置数据可离线加载，武器池不误用角色池结束日', () => {
  const data = getData();
  const c = data.bannerById.get('c17');
  const w = data.bannerById.get('w17');
  assert.equal(c.up6, '小刻');
  assert.equal(data.opByName.get('小刻').rarity, 6);
  assert.equal(c.end, '2026-12-23');
  assert.equal(w.up6, '甜美交易');
  assert.equal(w.start, '2026-11-25');
  assert.equal(w.end, null);
  assert.equal(w.pool6.length, 7);
  assert.ok(w.pool6.includes('J.E.T.'));
  assert.equal(w.pairedCharBanner, c.name);
});

test('官方空结果不覆盖本地缓存', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({ data: { list: [], total: 0 } }) }));
  const before = getData();
  const r = await sync();
  assert.equal(r.ok, false);
  assert.match(r.error, /保留/);
  assert.equal(getData(), before);
});

test('固定及未定结束日期按官方时间显示，未定结束日不显示为常驻', () => {
  const { bannerStatus } = require('../engine/banner-status');
  const data = getData();
  assert.equal(bannerStatus(data.bannerById.get('w17'), new Date('2026-11-25T11:59:59+08:00')), 'upcoming');
  assert.equal(bannerStatus(data.bannerById.get('w17'), new Date('2026-11-30T12:00:00+08:00')), 'open_ended');
  assert.equal(bannerStatus(data.bannerById.get('c17'), new Date('2026-12-23T11:59:59+08:00')), 'active');
  assert.equal(bannerStatus(data.bannerById.get('c17'), new Date('2026-12-23T12:00:00+08:00')), 'ended');
  assert.equal(bannerStatus(data.bannerById.get('c_std')), 'permanent');
});
