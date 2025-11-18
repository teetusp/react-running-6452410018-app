import React from "react";
import run from "../assets/run.png";
import { useNavigate } from "react-router-dom";
import supabase from "../lib/supabaseClient.js";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function ShowAllMyRun() {
  const navigate = useNavigate();
  const [runs, setRuns] = useState([]);

  const handleLoginClick = () => {
    navigate("/CreateMyrun");
  };

  useEffect(() => {
    try {
      // โค้ดที่จะให้ทำงานเมื่อมี Effect เกิดขึ้นกับ Component
      const fetchRuns = async () => {
        // ตึงจาก Supabase
        const { data, error } = await supabase
          .from("teetus_tb")
          .select("*")
          .order("created_at", { ascending: false });
        // ดึงมาแล้ว ให้ตรวจสอบ error
        if (error) {
          alert("เกิดข้อผิดพลาดในการดึงข้อมูลการกิน กรุณาลองใหม่อีกครั้ง");
          console.log("Fetch error :", error);
        } else {
          setRuns(data);
        }
      };

      // เรียกใช้ฟังก์ชันดึงข้อมูล
      fetchRuns();
    } catch (ex) {
      alert("เกิดข้อผิดพลาดในการดึงข้อมูลการกิน กรุณาลองใหม่อีกครั้ง");
      console.log("Fetch error :", ex);
    }
  }, []);

  const handleDeleteClick = async (id, run_image_url) => {
    const result = window.confirm("คุณต้องการลบข้อมูลการวิ่ง ใช่หรือไม่ ?");

    //ตรวจสอบ result ว่าผู้ใช้เลือกตกลง หรือยกเลิก
    if (result) {
      // ลบรูปออกจาก storage บน supabase ถ้ามี
      if (run_image_url != "") {
        //ตัดเอาแค่ชื่อรูป
        const image_name = run_image_url.split("/").pop();

        const { error } = await supabase.storage
          .from("teetus_bk")
          .remove([image_name]);

        if (error) {
          alert("เกิดข้อผิดพลาดในการลบรูปภาพ กรุณาลองใหม่อีกครั้ง");
          return;
        }
      }

      // ลบข้อมูลออกจาก table บน supabase
      const { error } = await supabase.from("teetus_tb").delete().eq("id", id);

      if (error) {
        alert("เกิดข้อผิดพลาดในการลบข้อมูล กรุณาลองใหม่อีกครั้ง");
        return;
      }

      alert("ลบข้อมูลการกินเรียบร้อยแล้ว");

      //ลบข้อมูลออกจาก UI
      setRuns(runs.filter((run) => run.id !== id));
      //หรือ window.location.reload()
    }
  };

  return (
    <div>
      <div className="w-7/12 mx-auto border-gray-300 p-6 shadow-md my-10 rounded-lg">
        <img src={run} alt="run" className="block mx-auto w-20 mt-5" />
        <h1 className="text-2xl font-bold text-center text-gray-700 mt-10">
          การวิ่งของฉัน
        </h1>

        <table className="w-full border border-gray-700 text-sm mt-10">
          <thead>
            <tr className="bg-gray-300">
              <th className="border border-gray-700 p-2">No.</th>
              <th className="border border-gray-700 p-2">วันที่วิ่ง</th>
              <th className="border border-gray-700 p-2">รูปที่วิ่ง</th>
              <th className="border border-gray-700 p-2">ระยะทางในการวิ่ง</th>
              <th className="border border-gray-700 p-2">สถานที่วิ่ง</th>
              <th className="border border-gray-700 p-2"></th>
            </tr>
          </thead>
          <tbody className="text-center">
            {runs.map((run , index) => (
              <tr key={run.id}>
                <td className="border border-gray-700 p-2">{index + 1}</td>
                <td className="border border-gray-700 p-2">{run.run_date}</td>
                <td className="border border-gray-700 p-2 text-center">
                  {run.run_image_url == "" ||
                  run.run_image_url == null ? (
                    "-"
                  ) : (
                    <img
                      src={run.run_image_url}
                      alt="รูปที่วิ่ง"
                      className="w-20 mx-auto"
                    />
                  )}
                </td>{" "}
                <td className="border border-gray-700 p-2">
                  {run.run_distance}
                </td>
                <td className="border border-gray-700 p-2">{run.run_place}</td>
                <td className="border border-gray-700 p-2">
                  <Link
                    to={`/updatemyrun/${run.id}`}
                    className="text-blue-500 underline mx-2 cursor-pointer"
                  >
                    แก้ไข
                  </Link>
                   <button
                    className="text-red-500 underline mx-2 cursor-pointer ml-5"
                    onClick={() =>
                      handleDeleteClick(run.id, run.run_image_url)
                    }
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          onClick={handleLoginClick}
          className="w-full bg-blue-700 p-3 rounded-md text-white mt-5 cursor-pointer"
        >
          เพิ่มข้อมูลการวิ่งของฉัน
        </button>
      </div>
    </div>
  );
}
