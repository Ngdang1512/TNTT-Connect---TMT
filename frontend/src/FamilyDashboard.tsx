import { useEffect, useState, type ReactNode } from "react";
import { Bell, BookOpenCheck, CalendarCheck, CheckCircle2, ChevronRight, GraduationCap, Home, Info, LogOut } from "lucide-react";
import { getStudents } from "./api/tnttApi";
import "./family-dashboard.css";

const TABS = [{ id:"overview",label:"Trang chính",icon:Home },{ id:"attendance",label:"Chuyên cần",icon:CalendarCheck },{ id:"grades",label:"Điểm số",icon:GraduationCap },{ id:"messages",label:"Thông báo",icon:Bell }] as const;
type Tab=(typeof TABS)[number]["id"];

export default function FamilyDashboard({ audience, onLogout }: { audience:"student"|"parent"; onLogout:()=>void }) {
  const [tab,setTab]=useState<Tab>("overview");
  const [student,setStudent]=useState({name:"Chưa có dữ liệu",christian:"",cls:"Chưa có lớp"});
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{let mounted=true;getStudents().then(items=>{if(mounted&&items[0]){setStudent(items[0]);setLoaded(true)}}).catch(()=>undefined);return()=>{mounted=false}},[]);
  return <div className={`family-app family-app--${audience}`}><header className="family-header"><div className="family-brand"><span>+</span><div><strong>TMT Connect</strong><small>Xứ đoàn Trung Mỹ Tây</small></div></div><div className="family-session"><span className="family-access">{audience==="parent"?"Phụ huynh":"Thiếu nhi"}</span><button onClick={onLogout}><LogOut size={16}/><span>Đăng xuất</span></button></div></header><main className="family-main">
    <section className="family-profile"><div className="family-avatar">{student.name.trim().charAt(0).toUpperCase()}</div><div><p>{audience==="parent"?"Thông tin của con":"Thông tin của em"}</p><h1>{student.christian ? `${student.christian} ${student.name}` : student.name}</h1><span><BookOpenCheck size={15}/>{student.cls}</span></div></section>
    <nav className="family-tabs" aria-label="Nội dung hồ sơ">{TABS.map(({id,label,icon:Icon})=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}><Icon size={19}/><span>{label}</span></button>)}</nav>
    {tab==="overview"&&<div className="family-content"><section className="family-state"><CheckCircle2 size={21}/><div><strong>{loaded?"Hồ sơ đã được kết nối":"Đang chờ kết nối hồ sơ"}</strong><span>{loaded?"Thông tin đang hiển thị từ hệ thống xứ đoàn.":"Vui lòng thử lại sau hoặc liên hệ Giáo lý viên."}</span></div></section><div className="family-links"><button onClick={()=>setTab("attendance")}><CalendarCheck size={21}/><span><strong>Xem chuyên cần</strong><small>Theo dõi các buổi học và Thánh lễ</small></span><ChevronRight size={18}/></button><button onClick={()=>setTab("grades")}><GraduationCap size={21}/><span><strong>Xem bảng điểm</strong><small>Kết quả giáo lý theo từng học kỳ</small></span><ChevronRight size={18}/></button><button onClick={()=>setTab("messages")}><Bell size={21}/><span><strong>Thông báo từ lớp</strong><small>Lịch học và thông tin cần lưu ý</small></span><ChevronRight size={18}/></button></div></div>}
    {tab==="attendance"&&<FamilyEmpty icon={<CalendarCheck size={30}/>} title="Chưa có dữ liệu chuyên cần" text="Lịch sử điểm danh sẽ hiển thị tại đây sau khi backend chuyên cần được hoàn thiện."/>}
    {tab==="grades"&&<FamilyEmpty icon={<GraduationCap size={30}/>} title="Chưa có bảng điểm" text="Điểm số sẽ hiển thị theo môn và học kỳ sau khi quy trình nhập điểm được xác nhận."/>}
    {tab==="messages"&&<FamilyEmpty icon={<Bell size={30}/>} title="Chưa có thông báo mới" text="Các cập nhật từ Ban Điều hành và Giáo lý viên sẽ xuất hiện tại đây."/>}
    <div className="family-help"><Info size={17}/><span>Đây là bản giao diện xem thông tin. Cổng truy cập TN/PH chưa được nối vào luồng xác thực.</span></div>
  </main></div>;
}
function FamilyEmpty({icon,title,text}:{icon:ReactNode;title:string;text:string}){return <section className="family-empty"><span>{icon}</span><h2>{title}</h2><p>{text}</p></section>}
