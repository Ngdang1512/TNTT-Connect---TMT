import FamilyDashboard from "./FamilyDashboard";
export default function StudentDashboard({onLogout}:{onLogout:()=>void}){return <FamilyDashboard audience="student" onLogout={onLogout}/>;}
