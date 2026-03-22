import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { token, chatId, text } = body;

  if (!token || !chatId || !text) {
    return NextResponse.json({ error: 'token, chatId, and text are required' }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const data = await res.json();

    if (!data.ok) {
      return NextResponse.json({ error: data.description ?? 'Failed to send message' }, { status: 400 });
    }

    return NextResponse.json({
      id: data.result.update_id ?? data.result.message_id,
      messageId: data.result.message_id,
      text: data.result.text,
      from: 'You',
      date: data.result.date,
      isOutgoing: true,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
