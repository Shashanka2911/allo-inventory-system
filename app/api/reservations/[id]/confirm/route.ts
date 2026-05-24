import { NextResponse } from "next/server";

export async function POST(
    req: Request,
    { params }: { params: { id: string } }
) {
    const reservationId = params.id;

    return NextResponse.json({
    success: true,
    reservationId,
    status: "CONFIRMED",
    });
}