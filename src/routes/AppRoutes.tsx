import { Navigate, Route, Routes } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { UserLayout } from '../layouts/UserLayout';
import { BrokerLayout } from '../layouts/BrokerLayout';
import { LandingPage } from '../pages/common/LandingPage';
import { SelectRolePage } from '../pages/common/SelectRolePage';
import { UserConditionInputPage } from '../pages/user/UserConditionInputPage';
import { UserAnalysisReportPage } from '../pages/user/UserAnalysisReportPage';
import { UserPropertyComparePage } from '../pages/user/UserPropertyComparePage';
import { UserProfitSimulatorPage } from '../pages/user/UserProfitSimulatorPage';
import { BrokerDashboardPage } from '../pages/broker/BrokerDashboardPage';
import { BrokerPropertyRegisterPage } from '../pages/broker/BrokerPropertyRegisterPage';
import { BrokerLeadManagementPage } from '../pages/broker/BrokerLeadManagementPage';
import { BrokerAnalyticsPage } from '../pages/broker/BrokerAnalyticsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="select-role" element={<SelectRolePage />} />
        <Route path="user" element={<UserLayout />}>
          <Route index element={<Navigate to="/user/input" replace />} />
          <Route path="input" element={<UserConditionInputPage />} />
          <Route path="report" element={<UserAnalysisReportPage />} />
          <Route path="properties" element={<UserPropertyComparePage />} />
          <Route path="simulator" element={<UserProfitSimulatorPage />} />
        </Route>
        <Route path="broker" element={<BrokerLayout />}>
          <Route index element={<Navigate to="/broker/dashboard" replace />} />
          <Route path="dashboard" element={<BrokerDashboardPage />} />
          <Route path="register" element={<BrokerPropertyRegisterPage />} />
          <Route path="leads" element={<BrokerLeadManagementPage />} />
          <Route path="analytics" element={<BrokerAnalyticsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
