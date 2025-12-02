"use client";
import { useEffect, useState } from "react";

export default function ParkingReport() {
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split("T")[0]; // YYYY-MM-DD
  });

  const [data, setData] = useState(null);

  async function fetchData(selectedDate) {
    const res = await fetch(`/api/by-date?date=${selectedDate}`);
    const json = await res.json();
    setData(json);
    console.log(json);
  }

  useEffect(() => {
    fetchData(date);
  }, [date]);
  const downloadWeeklyExcel = () => {
    const monday = "2025-11-24"; // example

    window.location.href = `/api/weekly/excel?start=${monday}`;
  };

  return (
    <div className="p-10">
      <div className="lg:flex justify-between items-center mb-6">
        <h1 className="text-2xl text-center font-bold">Parking Report</h1>

        {/* Calendar */}
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border lg:w-fit w-full px-3 py-2 rounded shadow"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-5 mb-8">
        <div className="p-6 shadow-lg lg:col-span-1 col-span-4 rounded-xl bg-white/60 backdrop-blur-md">
          <p className="text-gray-500">Total Parkings</p>
          <h2 className="text-3xl font-bold">{data?.count ?? "--"}</h2>
        </div>

        <div className="p-6 shadow-lg rounded-xl bg-white/60 backdrop-blur-md lg:col-span-1 col-span-4">
          <p className="text-gray-500">Total Earnings</p>
          <h2 className="text-3xl font-bold">₹ {data?.totalEarnings ?? 0}</h2>
        </div>

        <div className="p-6 shadow-lg rounded-xl bg-white/60 backdrop-blur-md lg:col-span-1 col-span-4">
          <p className="text-gray-500">Selected Date</p>
          <h2 className="text-xl font-semibold">{date}</h2>
        </div>
        <button
          onClick={downloadWeeklyExcel}
          className="bg-green-600 px-4 py-2 text-white rounded-lg flex items-center lg:col-span-1 col-span-4 justify-center gap-2"
        >
         <img src="/download.png" className="w-4"/> Download Weekly Report (Excel)
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full table-auto border">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">Vehicle</th>
              <th className="border p-2">Driver</th>
              <th className="border p-2">Phone</th>
              <th className="border p-2">In Time</th>
              <th className="border p-2">Out Time</th>
              <th className="border p-2">Advance</th>
              {/* <th className="border p-2">Total Due</th> */}
            </tr>
          </thead>

          <tbody>
            {data?.entries?.length > 0 ? (
              data.entries.map((e) => (
                <tr key={e._id}>
                  <td className="border p-2">{e.vehicleNumber}</td>
                  <td className="border p-2">{e.driverName}</td>
                  <td className="border p-2">{e.phone}</td>
                  <td className="border p-2">
                    {new Date(e.inTime).toLocaleString()}
                  </td>
                  <td className="border p-2">
                    {e.outTime
                      ? new Date(e.outTime).toLocaleString()
                      : "Inside"}
                  </td>
                  <td className="border p-2">{e.advanceAmount}</td>
                  {/* <td className="border p-2">
                    {e.totalDue != null ? `₹ ${e.totalDue}` : "--"}
                  </td> */}
                </tr>
              ))
            ) : (
              <tr>
                <td className="text-center p-4" colSpan="7">
                  No records found for this date
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
