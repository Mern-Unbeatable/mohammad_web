import { translate } from '@/i18n';
import { SUBSCRIPTION_PATH } from '@/modules/dash/user/subscription/constant/constants';
import { JOIN_PATH } from '../constant/constants';

const english = (key) => translate('en', key);

/**
 * Plan button: guests sign up, members (USER) continue to their subscription page,
 * where checkout happens; suppliers and admins have no membership and go home.
 */
export const pricingAction = ({ isAuthenticated, isUser, homePath }, t = english) => {
  if (!isAuthenticated) return { label: t('pricing.actions.getStarted'), to: JOIN_PATH };
  if (isUser) return { label: t('pricing.actions.choosePlan'), to: SUBSCRIPTION_PATH };
  return { label: t('pricing.actions.goToDashboard'), to: homePath };
};
