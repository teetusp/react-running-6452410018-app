import React, { useEffect } from "react";
import run from "../assets/run.png";
import { useState } from "react";
import supabase from "../lib/supabaseClient.js";
import { useParams, Link } from "react-router-dom";

export default function UpdateMyrun() {
  const id = useParams().id;

  const [run_date, setRunDate] = useState("");
  const [run_distance, setRunDistance] = useState("");
  const [run_place, setRunPlace] = useState("");
  const [runfile, setRunFile] = useState(null);
  const [runfilePreview, setRunFilePreview] = useState(null);

  useEffect(() => {
    const fatchRun = async () => {
      const { data, error } = await supabase
        .from("teetus_tb")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        alert("เกิดข้อผิดพลาดในการดึงข้อมูลการกิน กรุณาลองใหม่อีกครั้ง");
        console.log("Fetch error :", error);
      } else {
        setRunDate(data.run_date);
        setRunDistance(data.run_distance);
        setRunPlace(data.run_place);
        setRunFilePreview(data.run_image_url);
      }
    };
    fatchRun();
  }, []);

  //สร้างฟังก์ชันเลือกรูปและแสดงรูป
  const handleSelectImageAndPreview = (e) => {
    const file = e.target.files[0];

    if (file) {
      setRunFile(file);
      setRunFilePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveUpdateClick = async (e) => {
    e.preventDefault();

    //Validate UI
    if (run_date.trim().length === 0) {
      alert("กรุณากรอกวันที่วิ่ง ?");
      return;
    } else if (run_place.trim().length === 0) {
      alert("กรุณากรอกสถานที่วิ่ง ?");
      return;
    } else if (run_distance === undefined || run_distance == "") {
      alert("กรุณากรอกระยะทางที่วิ่ง ?");
      return;
    }

    //อัปโหลดรูปไปที่ storage บน Supabase
    //และGet URL ของรูปที่ storage ของ Supabase มาเก็บในตัวแปร
    let run_image_url = ""; //ตัวแปรเก็บ Url ของรูปที่อัปโหลดไปที่ Supabase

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

    if (runfile) {
      //ตรวจสอบก่อนว่าได้เลือกรูปหรือไม่
      //เปลี่ยนชื่อไฟล์
      const newFileName = Date.now() + "-" + runfile.name;

      //ทำการอัปโหลด
      const { error } = await supabase.storage
        .from("teetus_bk")
        .upload(newFileName, runfile);

      if (error) {
        alert("เกิดข้อผิดพลาดในการอัปโหลดรูป กรุณาลองใหม่อีกครั้ง...");
        return;
      }

      //กรณีอัปโหลดสำเร็จต้องไป Get URL ของรูปที่ storage ของ Supabase มาเก็บในตัวแปร
      const { data } = supabase.storage
        .from("teetus_bk")
        .getPublicUrl(newFileName);

      run_image_url = data.publicUrl;
    }

    //บันทึกแก้ไขข้อมูลไปที่ table บน Supabase
    const { error } = await supabase
      .from("teetus_tb")
      .update({
        run_date: run_date,
        run_distance: run_distance,
        run_place: run_place,
        run_image_url: run_image_url,
      })
      .eq("id", id);
    if (error) {
      alert("เกิดข้อผิดพลาดในการแก้ไขข้อมูล กรุณาลองใหม่อีกครั้ง...");
      return;
    }

    alert("บันทึกแก้ไขการวิ่งเรียบร้อยแล้ว");

    //Redirect ไปยังหน้า ShowAllKinkun
    document.location.href = '/showallmyrun';
  };

  return (
    <div>
      <div className="w-7/12 mx-auto border-gray-300 p-6 shadow-md my-10 rounded-lg">
        <img src={run} alt="run" className="block mx-auto w-20 mt-5" />
        <h1 className="text-2xl font-bold text-center text-gray-700 mt-10">
          แก้ไขข้อมูลการวิ่งของฉัน
        </h1>

        <form onSubmit={handleSaveUpdateClick} className="mt-5">
          <div>
            <label>ป้อนวันที่วิ่ง</label>
            <input
              value={run_date}
              onChange={(e) => setRunDate(e.target.value)}
              placeholder="ป้อนวันที่วิ่ง"
              type="text"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>

          <div className="mt-3">
            <label>ระยะทางในการวิ่ง</label>
            <input
              value={run_distance}
              onChange={(e) => setRunDistance(e.target.value)}
              placeholder="ระยะทางในการวิ่ง"
              type="number"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>

          <div className="mt-3">
            <label>สถานที่วิ่ง</label>
            <input
              value={run_place}
              onChange={(e) => setRunPlace(e.target.value)}
              placeholder="สถานที่วิ่ง"
              type="text"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>

          <div className="mt-3">
            <label>รูป</label>
            <input
              onChange={handleSelectImageAndPreview}
              type="file"
              className="hidden"
              id="imageSelect"
              accept="image/*"
            />
            <label
              htmlFor="imageSelect"
              className="py-2 px-4 bg-green-500 hover:bg-blue-700 cursor-pointer
                                  text-white rounded block w-30 text-center"
            >
              เลือกรูป
            </label>
            <div className="mt-3">
              {runfilePreview && (
                <img src={runfilePreview} alt="รูปการวิ่ง" className="w-30" />
              )}
            </div>
          </div>

          <div className="mt-4">
            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-700 cursor-pointer
                                    p-2 text-white rounded"
            >
              บันทึกแก้ไขการวิ่ง
            </button>
          </div>
        </form>
        <div className="text-center mt-4">
          <Link to="/showallmyrun" className="text-red-500 hover:text-red-700">
            กลับไปหน้าการวิ่งของฉัน
          </Link>
        </div>
      </div>
    </div>
  );
}
