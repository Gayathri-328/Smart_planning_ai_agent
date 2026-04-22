import { BrowserRouter, Routes, Route } from "react-router-dom";
import CreatePlanner from "./pages/CreatePlanner";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import TourPlanning from "./pages/TourPlanning";
import AcademicPlan from "./pages/AcademicPlanning";
import SmartPlan from "./pages/Smartplan";
import CareerPlan from "./pages/CareerPlanning";
import Reminders from "./pages/Reminders";
import Plans from "./pages/Plans";
import PlanView from "./pages/PlanView";
import CustomPlan from "./pages/CustomPlan";
import { ReminderProvider } from "./context/ReminderContext";

function App() {
  return (
    <ReminderProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CreatePlanner />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/plan-view/:id" element={<PlanView />} />
          <Route path="/plan/tour" element={<TourPlanning />} />
          <Route path="/plan/academic" element={<AcademicPlan />} />
          <Route path="/plan/skill" element={<SmartPlan />} />
          <Route path="/plan/career" element={<CareerPlan />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/create-plan" element={<CustomPlan />} />
        </Routes>
      </BrowserRouter>
    </ReminderProvider>
  );
}

export default App;
