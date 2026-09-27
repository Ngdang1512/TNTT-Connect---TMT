import { FormEvent, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, UserRoundCheck, X } from "lucide-react";
import { assignClassTeachers, createAcademicYear, createClass, deleteClass, getAcademicYears, getAssignableTeachers, getClasses, updateAcademicYear, updateClass, type AcademicYear, type AssignableTeacher, type ClassItem } from "./api/tnttApi";
import { compareVietnameseText } from "./utils/vietnameseSort";
import "./class-management.css";

export default function ClassManagement() {
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [teachers, setTeachers] = useState<AssignableTeacher[]>([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [yearForm, setYearForm] = useState({ name: "2026–2027", startsOn: "2026-09-01", endsOn: "2027-06-30", isCurrent: true });
  const [classForm, setClassForm] = useState({ name: "", nganh: "", phanDoan: "" });
  const [editing, setEditing] = useState<ClassItem | null>(null);
  const [assigning, setAssigning] = useState<ClassItem | null>(null);
  const [assignedIds, setAssignedIds] = useState<string[]>([]);
  const [leadId, setLeadId] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  async function reload(preferredYear?: string) {
    const [nextYears, users] = await Promise.all([getAcademicYears(), getAssignableTeachers()]);
    const yearId = preferredYear || selectedYear || nextYears.find(year => year.isCurrent)?.id || nextYears[0]?.id || "";
    setYears(nextYears);
    setTeachers(users);
    setSelectedYear(yearId);
    setClasses(yearId ? await getClasses(yearId) : []);
  }

  useEffect(() => { reload().catch(() => setNotice("Không thể tải dữ liệu. Hãy thử tải lại trang.")); }, []);
  useEffect(() => { if (selectedYear) getClasses(selectedYear).then(setClasses).catch(() => setNotice("Không thể tải danh sách lớp.")); }, [selectedYear]);

  const visibleClasses = useMemo(() => classes.filter(item => `${item.name} ${item.nganh} ${item.phanDoan}`.toLocaleLowerCase("vi").includes(search.toLocaleLowerCase("vi"))).sort((a, b) => compareVietnameseText(a.name, b.name)), [classes, search]);
  const selectedYearName = years.find(year => year.id === selectedYear)?.name;
  const totalStudents = classes.reduce((sum, item) => sum + item.studentCount, 0);
  const unassigned = classes.filter(item => !item.teachers.length).length;

  async function addYear(event: FormEvent) {
    event.preventDefault(); setBusy(true);
    try { const year = await createAcademicYear(yearForm); await reload(year.id); setNotice("Đã tạo năm học mới."); }
    catch { setNotice("Không thể tạo năm học. Kiểm tra tên và khoảng thời gian."); }
    finally { setBusy(false); }
  }
  async function makeCurrent(year: AcademicYear) {
    setBusy(true);
    try { await updateAcademicYear(year.id, { ...year, isCurrent: true }); await reload(year.id); setNotice(`Đã chọn ${year.name} làm năm học hiện hành.`); }
    catch { setNotice("Không thể đổi năm học hiện hành."); }
    finally { setBusy(false); }
  }
  async function addClass(event: FormEvent) {
    event.preventDefault(); if (!selectedYear) return; setBusy(true);
    try { await createClass({ academicYearId: selectedYear, ...classForm, isActive: true }); setClassForm({ name: "", nganh: "", phanDoan: "" }); setClasses(await getClasses(selectedYear)); setNotice("Đã thêm lớp."); }
    catch { setNotice("Không thể thêm lớp. Tên lớp có thể đã tồn tại."); }
    finally { setBusy(false); }
  }
  async function saveClass(event: FormEvent) {
    event.preventDefault(); if (!editing) return; setBusy(true);
    try { await updateClass(editing.id, editing); setEditing(null); setClasses(await getClasses(selectedYear)); setNotice("Đã cập nhật lớp."); }
    catch { setNotice("Không thể cập nhật lớp."); }
    finally { setBusy(false); }
  }
  function openAssignments(item: ClassItem) {
    setAssigning(item); setAssignedIds(item.teachers.map(teacher => teacher.userId)); setLeadId(item.teachers.find(teacher => teacher.isLeadTeacher)?.userId || "");
  }
  function toggleTeacher(id: string) {
    setAssignedIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
    if (leadId === id) setLeadId("");
  }
  async function saveAssignments() {
    if (!assigning) return; setBusy(true);
    try { await assignClassTeachers(assigning.id, assignedIds, leadId); setAssigning(null); setClasses(await getClasses(selectedYear)); setNotice("Đã lưu phân công GLV."); }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : "Không thể lưu phân công GLV."); }
    finally { setBusy(false); }
  }
  async function removeClass(item: ClassItem) {
    if (item.studentCount > 0 || !window.confirm(`Xóa lớp “${item.name}”? Thao tác này không thể hoàn tác.`)) return;
    setBusy(true);
    try { await deleteClass(item.id); setClasses(await getClasses(selectedYear)); setNotice("Đã xóa lớp rỗng."); }
    catch { setNotice("Không thể xóa lớp. Hãy chắc chắn lớp không còn thiếu nhi."); }
    finally { setBusy(false); }
  }

  return <section className="class-ledger">
    <header className="class-ledger__heading">
      <div><h1>Quản lý lớp và phân công GLV</h1><p>Thiết lập năm học, tổ chức lớp và chỉ định người phụ trách.</p></div>
      {selectedYearName && <div className="class-ledger__year-mark"><span>Năm học đang xem</span><strong>{selectedYearName}</strong></div>}
    </header>

    {notice && <div className="class-ledger__notice" role="status">{notice}<button aria-label="Đóng thông báo" onClick={() => setNotice("")}><X size={16}/></button></div>}

    <div className="year-workbench">
      <form className="year-form" onSubmit={addYear}>
        <div><h2>Tạo năm học</h2><p>Dùng một năm hiện hành để nhập lớp và hồ sơ.</p></div>
        <label>Tên năm học<input required value={yearForm.name} onChange={event => setYearForm({ ...yearForm, name: event.target.value })}/></label>
        <div className="year-form__dates"><label>Bắt đầu<input required type="date" value={yearForm.startsOn} onChange={event => setYearForm({ ...yearForm, startsOn: event.target.value })}/></label><label>Kết thúc<input required type="date" value={yearForm.endsOn} onChange={event => setYearForm({ ...yearForm, endsOn: event.target.value })}/></label></div>
        <label className="check-line"><input type="checkbox" checked={yearForm.isCurrent} onChange={event => setYearForm({ ...yearForm, isCurrent: event.target.checked })}/> Đặt làm năm học hiện hành</label>
        <button className="button-primary" disabled={busy}><Plus size={17}/> Tạo năm học</button>
      </form>
      <div className="year-index"><h2>Mục lục năm học</h2>{years.length ? <div className="year-index__list">{years.map(year => <button key={year.id} className={selectedYear === year.id ? "is-selected" : ""} onClick={() => setSelectedYear(year.id)}><span><strong>{year.name}</strong><small>{year.startsOn} → {year.endsOn} · {year.classCount} lớp</small></span>{year.isCurrent ? <em>Hiện hành</em> : <span className="year-index__make-current" onClick={event => { event.stopPropagation(); makeCurrent(year); }}>Chọn hiện hành</span>}</button>)}</div> : <p className="empty-copy">Chưa có năm học. Tạo năm học đầu tiên để bắt đầu.</p>}</div>
    </div>

    {selectedYear && <form className="new-class-row" onSubmit={addClass}>
      <div><h2>Thêm lớp vào {selectedYearName}</h2><p><strong>Phân đoàn</strong> là nhóm quản lý gồm nhiều lớp, ví dụ “Chiên Con”; có thể để trống.</p></div>
      <label>Tên lớp<input required placeholder="Khai Tâm 2B" value={classForm.name} onChange={event => setClassForm({ ...classForm, name: event.target.value })}/></label>
      <label>Ngành<input required placeholder="Chiên" value={classForm.nganh} onChange={event => setClassForm({ ...classForm, nganh: event.target.value })}/></label>
      <label>Phân đoàn<input placeholder="Chiên Con" value={classForm.phanDoan} onChange={event => setClassForm({ ...classForm, phanDoan: event.target.value })}/></label>
      <button className="button-primary" disabled={busy}><Plus size={17}/> Thêm lớp</button>
    </form>}

    <div className="ledger-summary" aria-label="Tổng quan lớp"><div><strong>{classes.length}</strong><span>Lớp</span></div><div><strong>{totalStudents}</strong><span>Thiếu nhi</span></div><div><strong>{unassigned}</strong><span>Lớp chưa có GLV</span></div></div>

    <div className="class-table">
      <div className="class-table__toolbar"><div><h2>Danh sách lớp</h2><span>{visibleClasses.length} lớp trong năm học</span></div><label className="class-search"><Search size={17}/><span className="sr-only">Tìm lớp</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm lớp, ngành, phân đoàn"/></label></div>
      <div className="class-table__scroll"><table><thead><tr><th>Lớp</th><th>Ngành / Phân đoàn</th><th>GLV phụ trách</th><th>Sĩ số</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{visibleClasses.map(item => <tr key={item.id}><td><strong>{item.name}</strong></td><td>{item.nganh}<small>{item.phanDoan || "Chưa phân đoàn"}</small></td><td>{item.teachers.length ? <div className="teacher-tags">{item.teachers.map(teacher => <span key={teacher.userId} className={teacher.isLeadTeacher ? "is-lead" : ""}>{teacher.displayName}{teacher.isLeadTeacher && " · chính"}</span>)}</div> : <span className="status-warning">Chưa phân công</span>}</td><td className="numeric">{item.studentCount}</td><td><span className={item.isActive ? "status-active" : "status-muted"}>{item.isActive ? "Hoạt động" : "Tạm ngưng"}</span></td><td><div className="row-actions"><button className="action-assign" onClick={() => openAssignments(item)}><UserRoundCheck size={16}/> Phân công</button><button aria-label={`Sửa ${item.name}`} onClick={() => setEditing({ ...item })}><Pencil size={16}/></button><button aria-label={`Xóa ${item.name}`} disabled={busy || item.studentCount > 0} title={item.studentCount > 0 ? "Chuyển thiếu nhi khỏi lớp trước khi xóa" : "Xóa lớp rỗng"} onClick={() => removeClass(item)}><Trash2 size={16}/></button></div></td></tr>)}{!visibleClasses.length && <tr><td colSpan={6}><div className="empty-state"><strong>Không tìm thấy lớp phù hợp</strong><span>Thử từ khóa khác hoặc thêm lớp mới ở phía trên.</span></div></td></tr>}</tbody></table></div>
    </div>

    {editing && <div className="cm-overlay" role="presentation" onMouseDown={() => setEditing(null)}><form className="cm-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-class-title" onSubmit={saveClass} onMouseDown={event => event.stopPropagation()}><div className="cm-dialog__head"><div><h2 id="edit-class-title">Chỉnh sửa lớp</h2><p>Cập nhật tên, ngành và trạng thái hoạt động.</p></div><button type="button" aria-label="Đóng" onClick={() => setEditing(null)}><X/></button></div><label>Tên lớp<input required value={editing.name} onChange={event => setEditing({ ...editing, name: event.target.value })}/></label><label>Ngành<input required value={editing.nganh} onChange={event => setEditing({ ...editing, nganh: event.target.value })}/></label><label>Phân đoàn<input value={editing.phanDoan} onChange={event => setEditing({ ...editing, phanDoan: event.target.value })}/></label><label className="check-line"><input type="checkbox" checked={editing.isActive} onChange={event => setEditing({ ...editing, isActive: event.target.checked })}/> Lớp đang hoạt động</label><div className="cm-dialog__actions"><button type="button" onClick={() => setEditing(null)}>Hủy</button><button className="button-primary" disabled={busy}>Lưu thay đổi</button></div></form></div>}

    {assigning && <div className="cm-overlay" role="presentation" onMouseDown={() => setAssigning(null)}><div className="cm-dialog cm-dialog--wide" role="dialog" aria-modal="true" aria-labelledby="assign-title" onMouseDown={event => event.stopPropagation()}><div className="cm-dialog__head"><div><h2 id="assign-title">Phân công GLV · {assigning.name}</h2><p>Một lớp có thể có nhiều GLV và một GLV có thể phụ trách nhiều lớp. Đã chọn {assignedIds.length} người.</p></div><button aria-label="Đóng" onClick={() => setAssigning(null)}><X/></button></div><div className="teacher-picker">{teachers.map(teacher => { const checked = assignedIds.includes(teacher.id); const otherClasses = classes.filter(item => item.id !== assigning.id && item.teachers.some(assigned => assigned.userId === teacher.id)); return <div key={teacher.id} className={checked ? "teacher-choice is-selected" : "teacher-choice"}><label><input type="checkbox" checked={checked} onChange={() => toggleTeacher(teacher.id)}/><span><strong>{teacher.displayName}</strong><small>{otherClasses.length ? `Đang phụ trách: ${otherClasses.map(item => item.name).join(", ")}` : `@${teacher.userName}`}</small></span></label><label className="lead-choice"><input type="radio" name="lead" disabled={!checked} checked={leadId === teacher.id} onChange={() => setLeadId(teacher.id)}/> GLV chính</label></div>})}{!teachers.length && <div className="empty-state"><strong>Chưa có tài khoản GLV hoạt động</strong><span>Tạo hoặc mở khóa tài khoản trong mục “Tài khoản & phân quyền”.</span></div>}</div><div className="cm-dialog__actions"><button onClick={() => setAssigning(null)}>Hủy</button><button className="button-primary" disabled={busy || !teachers.length} onClick={saveAssignments}>Lưu phân công</button></div></div></div>}
  </section>;
}
