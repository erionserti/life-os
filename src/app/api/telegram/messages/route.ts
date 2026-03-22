import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const chatId = searchParams.get('chatId');
  const offset = searchParams.get('offset') ?? '0';

  if (!token || !chatId) {
    return NextResponse.json({ error: 'token and chatId are required' }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/getUpdates?offset=${offset}&limit=50&allowed_updates=["message"]`,
      { cache: 'no-store' }
    );
    const data = await res.json();

    if (!data.ok) {
      return NextResponse.json({ error: data.description ?? 'Telegram API error' }, { status: 400 });
    }

    const messages = (data.result as TelegramUpdate[])
      .filter((u) => u.message?.chat?.id?.toString() === chatId || u.message?.chat?.username === chatId.replace('@', ''))
      .map((u) => ({
        id: u.update_id,
        messageId: u.message.message_id,
        text: u.message.text ?? '',
        from: u.message.from?.first_name ?? u.message.from?.username ?? 'Unknown',
        date: u.message.date,
      }));

    const lastUpdateId =
      data.result.length > 0 ? data.result[data.result.length - 1].update_id + 1 : parseInt(offset);

    return NextResponse.json({ messages, lastUpdateId });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

interface TelegramUpdate {
  update_id: number;
  message: {
    message_id: number;
    from?: { first_name?: string; username?: string };
    chat: { id: number; username?: string };
    text?: string;
    date: number;
  };
}
