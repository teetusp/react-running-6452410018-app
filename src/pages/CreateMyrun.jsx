import React from "react";
import run from "../assets/run.png";
import { useState } from "react";
import supabase from "../lib/supabaseClient.js";
import { Link } from "react-router-dom";

export default function CreateMyrun() {
  const [run_date, setRunDate] = useState("");
  const [run_distance, setRunDistance] = useState("");
  const [run_place, setRunPlace] = useState("");
  const [runfile, setRunFile] = useState(null);
  const [runfilePreview, setRunFilePreview] = useState(null);

  //สร้างฟังก์ชันเลือกรูปและแสดงรูป
  const handleSelectImageAndPreview = (e) => {
    const file = e.target.files[0];

    if (file) {
      setRunFile(file);
      setRunFilePreview(URL.createObjectURL(file));
    }
  };

  //สร้างฟังก์ชันบันทึกข้อมูลและอัปโหลดรูปไปที่ Supabase
  const handleSaveClick = async (e) => {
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

    let run_image_url = "";

    if (runfile) {
      //ตรวจสอบก่อนว่าได้เลือกรูปหรือไม่
      //เปลี่ยนชื่อไฟล์
      const newFileName = Date.now() + "-" + runfile.name;

      //ทำการอัปโหลด
      const { error } = await supabase.storage
        .from("teetus_bk")
        .upload(newFileName, runfile);

      if (error) {
        console.log(
          "เกิดข้อผิดพลาดในการอัปโหลดรูป กรุณาลองใหม่อีกครั้ง...",
          error
        );
        return;
      }

      //กรณีอัปโหลดสำเร็จต้องไป Get URL ของรูปที่ storage ของ Supabase มาเก็บในตัวแปร
      const { data } = supabase.storage
        .from("teetus_bk")
        .getPublicUrl(newFileName);

      run_image_url = data.publicUrl;
    }

    //บันทึกข้อมูลไปที่ table บน Supabase
    const { error } = await supabase.from("teetus_tb").insert({
      run_date: run_date,
      run_place: run_place,
      run_distance: run_distance,
      run_image_url: run_image_url,
    });

    if (error) {
      alert("เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง...");
      console.log(
        "เกิดข้อผิดพลาดในการเพิ่มข้อมูล กรุณาลองใหม่อีกครั้ง...",
        error
      );
      return;
    } else {
      alert("เพิ่มข้อมูลสําเร็จ");
      document.location.href = "/showallmyrun";
    }
  };

  return (
    <div>
      <div className="w-7/12 mx-auto border-gray-300 p-6 shadow-md my-10 rounded-lg">
        <img src={run} alt="run" className="block mx-auto w-20 mt-5" />
        <h1 className="text-2xl font-bold text-center text-gray-700 mt-10">
          เพิ่มข้อมูลการวิ่งของฉัน
        </h1>

        <form onSubmit={handleSaveClick}>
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
              บันทึกการวิ่ง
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
