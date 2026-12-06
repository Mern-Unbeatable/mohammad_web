import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import {
  fetchEntitlements,
  toEntitlementsModel,
  userSubscriptionsReducer,
} from '@/features/dash/user/subscriptions';
import { userProfileReducer } from '@/features/dash/user/profile';

/**
 * Store with optional backend entitlements (`payload`), entitlement load state
 * and a legacy `/subscriptions/me`-style subscription on the profile.
 */
export const makeAccessStore = ({ payload, loading = false, error = null, subscription } = {}) => {
  let subscriptions = userSubscriptionsReducer(undefined, { type: '@@init' });
  if (payload) {
    subscriptions = userSubscriptionsReducer(
      subscriptions,
      fetchEntitlements.fulfilled(toEntitlementsModel(payload), 'test', undefined),
    );
  }
  subscriptions = { ...subscriptions, entitlementsLoading: loading, entitlementsError: error };

  return configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer, userProfile: userProfileReducer },
    preloadedState: {
      userSubscriptions: subscriptions,
      userProfile: {
        ...userProfileReducer(undefined, { type: '@@init' }),
        user: subscription ? { subscription } : null,
      },
    },
  });
};

export const renderWithAccess = (ui, { path = '/', store, ...access } = {}) => {
  return renderToStaticMarkup(
    <Provider store={store ?? makeAccessStore(access)}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </Provider>,
  );
};
