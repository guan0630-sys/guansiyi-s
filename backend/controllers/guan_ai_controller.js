/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const guan_pool = require('../config/guan_db');
const { guan_ok, guan_fail } = require('../utils/guan_response');

// 调用大模型生成歌曲乐评（密钥仅保存在后端 .env）
exports.guan_review = async (req, res) => {
  const guan_song_id = req.body.songId;
  if (!guan_song_id) {
    guan_fail(res, '请先指定歌曲');
    return;
  }

  try {
    const [guan_rows] = await guan_pool.query(
      `SELECT s.guan_title, ar.guan_name AS guan_artist_name, al.guan_name AS guan_album_name, s.guan_release_date
       FROM guan_song s
       JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
       JOIN guan_album al ON al.guan_id = s.guan_album_id
       WHERE s.guan_id = ?`,
      [guan_song_id]
    );
    if (!guan_rows.length) {
      guan_fail(res, '歌曲不存在');
      return;
    }

    const guan_key = process.env.LLM_API_KEY;
    if (!guan_key) {
      guan_fail(res, '未配置大模型密钥，请检查 backend/.env');
      return;
    }

    const guan_song = guan_rows[0];
    const guan_prompt = `请以网易云音乐乐评区用户的身份，为歌曲《${guan_song.guan_title}》`
      + `（歌手：${guan_song.guan_artist_name}，专辑：${guan_song.guan_album_name}）写一段 120 字以内的中文乐评。`
      + '要求：有画面感、真诚、不堆砌辞藻，不要出现"作为AI"之类表述，直接输出正文。';

    const guan_controller = new AbortController();
    const guan_timer = setTimeout(() => guan_controller.abort(), 30000);
    let guan_response;

    try {
      guan_response = await fetch((process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1') + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + guan_key
        },
        body: JSON.stringify({
          model: process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
          messages: [
            { role: 'system', content: '你是网易云音乐社区里擅长写乐评的用户，文字温暖、克制、有共鸣。' },
            { role: 'user', content: guan_prompt }
          ],
          temperature: 0.85,
          max_tokens: 400
        }),
        signal: guan_controller.signal
      });
    } finally {
      clearTimeout(guan_timer);
    }

    if (!guan_response.ok) {
      const guan_error_text = await guan_response.text();
      console.error('[guan] 大模型调用失败：HTTP ' + guan_response.status + ' ' + guan_error_text.slice(0, 200));
      guan_fail(res, '大模型调用失败（HTTP ' + guan_response.status + '），请稍后再试');
      return;
    }

    const guan_data = await guan_response.json();
    const guan_review_text = guan_data.choices && guan_data.choices[0]
      && guan_data.choices[0].message && guan_data.choices[0].message.content;

    if (!guan_review_text) {
      guan_fail(res, '大模型未返回有效内容');
      return;
    }

    guan_ok(res, {
      review: guan_review_text.trim(),
      model: process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Flash'
    }, '乐评生成成功');
  } catch (guan_error) {
    if (guan_error.name === 'AbortError') {
      console.error('[guan] 大模型调用超时');
      guan_fail(res, '大模型响应超时，请稍后再试');
      return;
    }
    console.error('[guan] AI 乐评失败：', guan_error.message);
    guan_fail(res, 'AI 乐评生成失败');
  }
};
