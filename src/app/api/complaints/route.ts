import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { COMPLAINT_CATEGORIES, PRIORITY_LEVELS } from "@/lib/constants";
import type { ComplaintCategory, ComplaintPriority } from "@/types";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const priority = searchParams.get("priority")?.trim() || "";
    const scope = searchParams.get("scope")?.trim() || "mine";

    const isAdminScope = scope === "all" && user.role === "ADMIN";
    if (scope === "all" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Admin access required." },
        { status: 403 }
      );
    }

    const baseWhere = isAdminScope ? {} : { userId: user.id };

    const allScopedComplaints = await prisma.complaint.findMany({
      where: baseWhere,
      select: {
        id: true,
        category: true,
        status: true,
        priority: true,
        createdAt: true,
      },
    });

    const stats = {
      total: allScopedComplaints.length,
      pending: allScopedComplaints.filter((c) => c.status === "Pending").length,
      inProgress: allScopedComplaints.filter((c) => c.status === "In Progress")
        .length,
      resolved: allScopedComplaints.filter((c) => c.status === "Resolved")
        .length,
      byCategory: COMPLAINT_CATEGORIES.map((cat) => ({
        category: cat,
        count: allScopedComplaints.filter((c) => c.category === cat).length,
      })),
    };

    const filteredWhere: Record<string, unknown> = { ...baseWhere };
    if (category && category !== "All") {
      filteredWhere.category = category;
    }
    if (status && status !== "All") {
      filteredWhere.status = status;
    }
    if (priority && priority !== "All") {
      filteredWhere.priority = priority;
    }
    if (search) {
      filteredWhere.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const complaints = await prisma.complaint.findMany({
      where: filteredWhere,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ complaints, stats });
  } catch (error) {
    console.error("GET /api/complaints error:", error);
    return NextResponse.json(
      { error: "Failed to load complaints." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    const location =
      typeof body.location === "string" ? body.location.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const incidentDateRaw =
      typeof body.incidentDate === "string" ? body.incidentDate.trim() : "";
    const priority =
      typeof body.priority === "string" ? body.priority.trim() : "Medium";
    const imageUrl =
      typeof body.imageUrl === "string" && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : null;
    const aiAssisted = Boolean(body.aiAssisted);

    if (!title || title.length < 5) {
      return NextResponse.json(
        { error: "Complaint title must be at least 5 characters long." },
        { status: 400 }
      );
    }

    if (!COMPLAINT_CATEGORIES.includes(category as ComplaintCategory)) {
      return NextResponse.json(
        { error: "Please select a valid complaint category." },
        { status: 400 }
      );
    }

    if (!location || location.length < 3) {
      return NextResponse.json(
        { error: "Please specify a valid location." },
        { status: 400 }
      );
    }

    if (!description || description.length < 15) {
      return NextResponse.json(
        { error: "Detailed description must be at least 15 characters long." },
        { status: 400 }
      );
    }

    if (!PRIORITY_LEVELS.includes(priority as ComplaintPriority)) {
      return NextResponse.json(
        { error: "Priority must be Low, Medium, or High." },
        { status: 400 }
      );
    }

    const parsedDate = incidentDateRaw ? new Date(incidentDateRaw) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "Please provide a valid date." },
        { status: 400 }
      );
    }

    if (imageUrl && imageUrl.length > 4_000_000) {
      return NextResponse.json(
        { error: "Uploaded image is too large. Please keep it under 3 MB." },
        { status: 400 }
      );
    }

    const complaint = await prisma.complaint.create({
      data: {
        title,
        category,
        location,
        description,
        imageUrl,
        incidentDate: parsedDate,
        priority,
        status: "Pending",
        aiAssisted,
        userId: user.id,
        statusHistory: {
          create: {
            status: "Pending",
            remarks: "Complaint submitted and queued for review.",
            updatedBy: user.name,
          },
        },
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ complaint }, { status: 201 });
  } catch (error) {
    console.error("POST /api/complaints error:", error);
    return NextResponse.json(
      { error: "Failed to submit complaint." },
      { status: 500 }
    );
  }
}
