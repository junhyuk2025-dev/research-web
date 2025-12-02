"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import ABI from "../abi/ResearchNote.json";

const CONTRACT_ADDRESS = "0x6F36fD96e5809Be5a3AF57BbB64e2a9DE183f7f5";

export default function Home() {
  const [note, setNote] = useState("");
  const [current, setCurrent] = useState("");
  const [contract, setContract] = useState<any>(null);

  async function connectWallet() {
    if (!window.ethereum) {
      alert("MetaMask 필요!");
      return;
    }
    await window.ethereum.request({ method: "eth_requestAccounts" });
    alert("지갑 연결됨!");
    load();
  }

  async function load() {
    if (!window.ethereum) return;

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const c = new ethers.Contract(CONTRACT_ADDRESS, ABI.abi, signer);

    setContract(c);

    try {
      const saved = await c.getNote();
      setCurrent(saved);
    } catch (err) {
      console.error(err);
    }
  }

  async function saveNote() {
    if (!contract) {
      alert("지갑 먼저 연결하세요!");
      return;
    }

    try {
      const tx = await contract.setNote(note, {
        gasLimit: 100000,
      });
      await tx.wait();
      alert("저장 완료!");

      const updated = await contract.getNote();
      setCurrent(updated);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Arial",
        color: "white",
        backgroundColor: "#111",
        minHeight: "100vh",
      }}
    >
      <h1 style={{ fontSize: "26px", marginBottom: "20px" }}>Research Note UI</h1>

      <button
        onClick={connectWallet}
        style={{
          padding: "10px 20px",
          backgroundColor: "#333",
          border: "1px solid #555",
          borderRadius: "6px",
          cursor: "pointer",
          marginBottom: "20px",
        }}
      >
        지갑 연결 + 로드
      </button>

      <div style={{ marginBottom: "30px" }}>
        <h3>현재 저장된 노트:</h3>
        <p style={{ fontSize: "20px", fontWeight: "bold" }}>
          {current || "아직 없음"}
        </p>
      </div>

      <div
        style={{
          marginTop: "40px",
          display: "flex",
          flexDirection: "column",
          maxWidth: "400px",
        }}
      >
        <label style={{ marginBottom: "10px" }}>새로운 노트 내용 입력:</label>

        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #555",
            marginBottom: "10px",
          }}
        />

        <button
          onClick={saveNote}
          style={{
            padding: "10px",
            backgroundColor: "#4a8",
            color: "black",
            fontWeight: "bold",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          저장
        </button>
      </div>
    </div>
  );
}
