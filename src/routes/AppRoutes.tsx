import { Navigate, Route, Routes } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { UserLayout } from '../layouts/UserLayout';
import { LandingPage } from '../pages/common/LandingPage';
import { UserConditionInputPage } from '../pages/user/UserConditionInputPage';
import { UserAnalysisReportPage } from '../pages/user/UserAnalysisReportPage';
import { UserPropertyComparePage } from '../pages/user/UserPropertyComparePage';
import { UserProfitSimulatorPage } from '../pages/user/UserProfitSimulatorPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="user" element={<UserLayout />}>
          <Route index element={<Navigate to="/user/input" replace />} />
          <Route path="input" element={<UserConditionInputPage />} />
          <Route path="report" element={<UserAnalysisReportPage />} />
          <Route path="properties" element={<UserPropertyComparePage />} />
          <Route path="simulator" element={<UserProfitSimulatorPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
