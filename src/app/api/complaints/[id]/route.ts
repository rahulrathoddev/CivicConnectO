import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { COMPLAINT_STATUSES } from "@/lib/constants";
import type { ComplaintStatus } from "@/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        statusHistory: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!complaint) {
      return NextResponse.json(
        { error: "Complaint not found." },
        { status: 404 }
      );
    }

    if (complaint.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "You do not have permission to view this complaint." },
        { status: 403 }
      );
    }

    return NextResponse.json({ complaint });
  } catch (error) {
    console.error("GET /api/complaints/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch complaint details." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only administrators can update complaints." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.complaint.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Complaint not found." },
        { status: 404 }
      );
    }

    const nextStatus =
      typeof body.status === "string" ? body.status.trim() : existing.status;

    if (!COMPLAINT_STATUSES.includes(nextStatus as ComplaintStatus)) {
      return NextResponse.json(
        { error: "Invalid status value." },
        { status: 400 }
      );
    }

    const nextRemarks =
      typeof body.adminRemarks === "string"
        ? body.adminRemarks.trim()
        : existing.adminRemarks;

    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        status: nextStatus,
        adminRemarks: nextRemarks || null,
        statusHistory: {
          create: {
            status: nextStatus,
            remarks:
              nextRemarks ||
              `Status updated from ${existing.status} to ${nextStatus}.`,
            updatedBy: user.name,
          },
        },
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ complaint: updated });
  } catch (error) {
    console.error("PATCH /api/complaints/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update complaint." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only administrators can delete complaints." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.complaint.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Complaint not found." },
        { status: 404 }
      );
    }

    await prisma.complaint.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/complaints/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete complaint." },
      { status: 500 }
    );
  }
}
