import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
    try {
    const body = await req.json();

    const { productId, warehouseId, quantity } = body;

    const inventory = await prisma.inventory.findFirst({
        where: {
        productId,
        warehouseId,
        },
    });

    if (!inventory) {
        return NextResponse.json(
        { error: "Inventory not found" },
        { status: 404 }
        );
    }

    const availableStock =
        inventory.totalStock - inventory.reservedStock;

    if (availableStock < quantity) {
        return NextResponse.json(
        { error: "Not enough stock" },
        { status: 409 }
        );
    }

    await prisma.inventory.update({
        where: {
        id: inventory.id,
        },
        data: {
        reservedStock: inventory.reservedStock + quantity,
        },
    });

    const reservation = await prisma.reservation.create({
        data: {
        productId,
        warehouseId,
        quantity,
        expiresAt: new Date(
          Date.now() + 10 * 60 * 1000
        ),
        },
    });

    return NextResponse.json(reservation);
    } catch (error) {
    console.error(error);

    return NextResponse.json(
        {
        error: "Reservation failed",
        details: String(error),
        },
        { status: 500 }
    );
    }
}