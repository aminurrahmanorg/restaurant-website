import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const text = req.nextUrl.searchParams.get("text") || "";
  if (!text) return NextResponse.json({ translated: "" }, { status: 400 });
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ar`,
    );
    if (!res.ok) {
      return NextResponse.json({ translated: "" }, { status: 502 });
    }

    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const translated = data.responseData?.translatedText?.trim() || "";
    const providerWarning =
      /mymemory warning|available translations for today|usagelimits/i.test(
        translated,
      );

    if (data.responseStatus !== 200 || !translated || providerWarning) {
      return NextResponse.json({ translated: "" }, { status: 502 });
    }

    return NextResponse.json({ translated });
  } catch (error) {
    console.error("Unable to translate product name to Arabic.", error);
    return NextResponse.json({ translated: "" }, { status: 500 });
  }
}
