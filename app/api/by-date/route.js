// import { connectDB } from "@/lib/mongodb";
// import Parking from "@/models/Parking";

// export async function GET(req) {
//   await connectDB();

//   const { searchParams } = new URL(req.url);
//   const date = searchParams.get("date");

//   if (!date) {
//     return Response.json(
//       { error: "Date is required (YYYY-MM-DD)" },
//       { status: 400 }
//     );
//   }

//   // Convert to start & end of day
//   const start = new Date(`${date}T00:00:00.000Z`);
//   const end = new Date(`${date}T23:59:59.999Z`);

//   // Find all entries whose inTime OR outTime falls on that day
//   const entries = await Parking.find({
//     $or: [
//       { inTime: { $gte: start, $lte: end } },
//       { outTime: { $gte: start, $lte: end } }
//     ]
//   }).sort({ inTime: 1 });

//   // Calculate total parking count
//   const count = entries.length;

//   // Calculate earnings (only vehicles that are OUT)
//   const totalEarnings = entries
//     .filter(e => e.totalDue != null)
//     .reduce((sum, e) => sum + e.totalDue, 0);

//   return Response.json({
//     date,
//     count,
//     totalEarnings,
//     entries,
//   });
// }
import { connectDB } from "@/lib/mongodb";
import Parking from "@/models/Parking";

export async function GET(req) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");

  if (!date) {
    return Response.json({ error: "date required" }, { status: 400 });
  }

  // Define day range
  const start = new Date(`${date}T00:00:00.000Z`);
  const end = new Date(`${date}T23:59:59.999Z`);

  // Get all entries for that day
  const entries = await Parking.find({
    $or: [
      { inTime: { $gte: start, $lte: end } },
      { outTime: { $gte: start, $lte: end } }
    ]
  });

  // Count of Vehicles
  const count = entries.length;

  // ⭐ SUM OF ADVANCE AMOUNT (YOUR REQUESTED TOTAL EARNING)
  const totalEarnings = entries.reduce(
    (sum, entry) => sum + (Number(entry.advanceAmount) || 0),
    0
  );

  return Response.json({
    date,
    count,
    totalEarnings,
    entries,
  });
}
