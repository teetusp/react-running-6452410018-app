import React from "react";
import run from "../assets/run.png";
import { useNavigate } from "react-router-dom"; 



export default function Home() {
  const navigate = useNavigate();

  const handleLoginClick = () => {
  navigate("/ShowAllMyrun");
}
  return (
    <div>
      <div className="w-7/12 mx-auto border-gray-300 p-6 shadow-md my-10 rounded-lg">
        <img src={run} alt="run" className="block mx-auto w-20 mt-5" />
        <h1 className="text-2xl font-bold text-center text-gray-700 mt-10">
          Welcome to MyRun
        </h1>

        <h2 className="text-lg font-bold text-center text-gray-700 mt-10">
          Your Personal running record
        </h2>

        <h2 className="text-lg font-bold text-center text-gray-700 mt-10">
          You can create and update your running record
        </h2>
        <button
          onClick={handleLoginClick}
          className="block mx-auto bg-blue-700 p-3 rounded-md text-white mt-5 cursor-pointer"
        >
          เข้าสู้หน้าข้อมูลการวิ่งของฉัน
        </button>
      </div>
    </div>
  );
}
