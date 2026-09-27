import FamilyDashboard from "./FamilyDashboard";
export default function ParentDashboard({onLogout}:{onLogout:()=>void}){return <FamilyDashboard audience="parent" onLogout={onLogout}/>;}
