import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, CheckCircle2, RefreshCw, TriangleAlert } from "lucide-react";
import { scanQrCode } from "./api/tnttApi";

export default function TeacherQrScanner({classGroupId,kind,onRecorded}:{classGroupId:string;kind:number;onRecorded:(result:{studentId:string;occurredAt:string;status:number;alreadyRecorded:boolean})=>void}){
  const [state,setState]=useState<"starting"|"ready"|"success"|"error">("starting"),[message,setMessage]=useState("Đang mở camera…");
  const scanner=useRef<Html5Qrcode|null>(null),locked=useRef(false),onRecordedRef=useRef(onRecorded);
  useEffect(()=>{onRecordedRef.current=onRecorded},[onRecorded]);
  const stop=useCallback(async()=>{const current=scanner.current;scanner.current=null;if(current?.isScanning)await current.stop().catch(()=>undefined)},[]);
  const start=useCallback(async()=>{await stop();locked.current=false;setState("starting");setMessage("Đang mở camera…");if(!navigator.mediaDevices?.getUserMedia){setState("error");setMessage("Trình duyệt này không hỗ trợ camera.");return}try{const instance=new Html5Qrcode("teacher-qr-reader");scanner.current=instance;await instance.start({facingMode:"environment"},{fps:10,qrbox:{width:230,height:230}},async text=>{if(locked.current)return;locked.current=true;try{const result=await scanQrCode(text,classGroupId,kind);const time=new Date(result.occurredAt).toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit",second:"2-digit"});setState("success");setMessage(result.alreadyRecorded?`${result.studentName} đã điểm danh trước đó lúc ${time}. Trạng thái được giữ nguyên.`:`${result.studentName} đã quét QR lúc ${time}.`);onRecordedRef.current({studentId:result.studentId,occurredAt:result.occurredAt,status:result.status,alreadyRecorded:result.alreadyRecorded})}catch(e){setState("error");setMessage(e instanceof Error?e.message:"Không thể ghi nhận QR.")}finally{window.setTimeout(()=>{locked.current=false;setState("ready");setMessage("Sẵn sàng quét mã tiếp theo.")},500)}},()=>undefined);setState("ready");setMessage("Đưa QR của thiếu nhi vào khung.")}catch(e){setState("error");setMessage(e instanceof DOMException&&e.name==="NotAllowedError"?"Bạn chưa cấp quyền camera. Hãy cấp quyền rồi thử lại.":"Không thể mở camera trên thiết bị này.")}},[classGroupId,kind,stop]);
  useEffect(()=>{void start();return()=>{void stop()}},[start,stop]);
  return <section className="teacher-scanner"><div className="teacher-camera"><div id="teacher-qr-reader"/><span className="scan-corners" aria-hidden="true"/></div><div className={`scan-feedback ${state}`}>
    {state==="success"?<CheckCircle2 size={22}/>:state==="error"?<TriangleAlert size={22}/>:state==="ready"?<Camera size={22}/>:<RefreshCw className="spin" size={22}/>}<div><strong>{state==="success"?"Điểm danh thành công":state==="error"?"Cần kiểm tra":"Quét QR điểm danh"}</strong><span>{message}</span></div>
  </div>{state==="error"&&<button className="camera-retry" onClick={()=>void start()}><CameraOff size={17}/>Mở lại camera</button>}</section>
}
