import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import ForgotPassword from './pages/ForgotPassword'
import AdminUsers from './pages/admin/AdminUsers'
import AdminCreateMember from './pages/admin/AdminCreateMember'
import AddTrainer from './pages/admin/AddTrainer'
import AddDietExpert from './pages/admin/AddDietExpert'
import MemberOnboarding from './pages/member/MemberOnboarding'
import MemberDashboard from './pages/member/MemberDashboard'
import MemberCheckIn from './pages/member/MemberCheckIn'
import DietLog from './pages/member/DietLog'
import WorkoutLog from './pages/member/WorkoutLog'
import ViewProgress from './pages/member/ViewProgress'
import MemberHistory from './pages/member/MemberHistory'
import TrainerDashboard from './pages/trainer/TrainerDashboard'
import TrainerReview from './pages/trainer/TrainerReview'
import TrainerAssignments from './pages/trainer/TrainerAssignments'
import TrainerMembers from './pages/trainer/TrainerMembers'
import DietExpertDashboard from './pages/diet/DietExpertDashboard'
import DietReview from './pages/diet/DietReview'
import DietExpertAssignments from './pages/diet/DietExpertAssignments'
import DietMembers from './pages/diet/DietMembers'
import FitnessExpertDashboard from './pages/fitness/FitnessExpertDashboard'
import FitnessExpertAssignments from './pages/fitness/FitnessExpertAssignments'
import FitnessExpertProfile from './pages/fitness/FitnessExpertProfile'
import MemberTeam from './pages/member/MemberTeam'
import TrainerProfile from './pages/trainer/TrainerProfile'
import DietProfile from './pages/diet/DietProfile'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/app" element={<Layout />}>
          {/* Admin */}
          <Route path="admin/users" element={<AdminUsers />} />
          <Route path="admin/create-member" element={<AdminCreateMember />} />
          <Route path="admin/add-trainer" element={<AddTrainer />} />
          <Route path="admin/add-diet-expert" element={<AddDietExpert />} />

          {/* Member */}
          <Route path="member/onboarding" element={<MemberOnboarding />} />
          <Route path="member/dashboard" element={<MemberDashboard />} />
          <Route path="member/weekly-checkin" element={<MemberCheckIn />} />
          <Route path="member/diet-log" element={<DietLog />} />
          <Route path="member/workout-log" element={<WorkoutLog />} />
          <Route path="member/progress" element={<ViewProgress />} />
          <Route path="member/history" element={<MemberHistory />} />
          <Route path="member/my-team" element={<MemberTeam />} />

          {/* Trainer */}
          <Route path="trainer/dashboard" element={<TrainerDashboard />} />
          <Route path="trainer/review/:memberId" element={<TrainerReview />} />
          <Route path="trainer/assignments" element={<TrainerAssignments />} />
          <Route path="trainer/members" element={<TrainerMembers />} />
          <Route path="trainer/profile" element={<TrainerProfile />} />

          {/* Diet Expert */}
          <Route path="diet/dashboard" element={<DietExpertDashboard />} />
          <Route path="diet/review/:memberId" element={<DietReview />} />
          <Route path="diet/assignments" element={<DietExpertAssignments />} />
          <Route path="diet/members" element={<DietMembers />} />
          <Route path="diet/profile" element={<DietProfile />} />

          {/* Fitness Expert */}
          <Route path="fitness/dashboard" element={<FitnessExpertDashboard />} />
          <Route path="fitness/assignments" element={<FitnessExpertAssignments />} />

          <Route path="fitness/profile" element={<FitnessExpertProfile />} />
        </Route>
      </Routes>
    </Router >
  )
}

export default App

