/**
 * Centralized API endpoints — paths relative to `VITE_API_BASE_URL`
 * (Postman `baseUrl`, e.g. `http://localhost:4000/api/v1`).
 *
 * Grouped by role surface, matching Lab-Unity.postman_collection.json:
 * Auth (shared) → Public → Admin → Supplier → User
 */

export const API_ENDPOINTS = {
  // ═══════════════════════════════════════════════════════════════════════
  // Shared auth (all roles)
  // ═══════════════════════════════════════════════════════════════════════
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
    VERIFY_RESET_TOKEN: "/auth/reset-password/verify",
    ME: "/auth/me",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // Public (no auth / optional auth)
  // ═══════════════════════════════════════════════════════════════════════
  PUBLIC: {
    HEALTH: "/health",
    CONTACT: "/contact",
    BLOGS: {
      LIST: "/blogs",
      BY_SLUG: (slug) => `/blogs/${slug}`,
    },
    /** Same `/general` reads as members; optional auth + guest view cookie on the server. */
    GENERAL: {
      LIST: "/general",
      DETAILS: (postId) => `/general/${postId}`,
    },
    SUBSCRIPTION_PLANS: "/subscriptions/plans",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // Messaging (all roles; realtime events arrive over Socket.IO)
  // ═══════════════════════════════════════════════════════════════════════
  MESSAGES: {
    LIST: "/messages",
    RECIPIENTS: "/messages/recipients",
    UNREAD: "/messages/unread",
    DIRECT: "/messages/direct",
    DIRECT_WITH: (userId) => `/messages/direct/${userId}`,
    GROUP: "/messages/group",
    DETAILS: (conversationId) => `/messages/${conversationId}`,
    UPDATE_GROUP: (conversationId) => `/messages/${conversationId}`,
    /** Public upload; group photos are shown to every member. */
    GROUP_PHOTO_UPLOAD: "/uploads",
    THREAD: (conversationId) => `/messages/${conversationId}/messages`,
    SEND: (conversationId) => `/messages/${conversationId}/messages`,
    DELETE_MESSAGE: (conversationId, messageId) =>
      `/messages/${conversationId}/messages/${messageId}`,
    EDIT_MESSAGE: (conversationId, messageId) =>
      `/messages/${conversationId}/messages/${messageId}`,
    READ: (conversationId) => `/messages/${conversationId}/read`,
    PARTICIPANTS: (conversationId) => `/messages/${conversationId}/participants`,
    PARTICIPANT: (conversationId, userId) =>
      `/messages/${conversationId}/participants/${userId}`,
    LEAVE: (conversationId) => `/messages/${conversationId}/leave`,
    /** WebRTC ICE servers (STUN/TURN) for voice calls. */
    ICE_SERVERS: "/messages/ice-servers",
    /** Voice-call history for a conversation. */
    CALLS: (conversationId) => `/messages/${conversationId}/calls`,
    /** Private chat upload; returns a key, files are only reachable through signed links. */
    UPLOAD: "/messages/attachments",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // Payment history & Stripe invoices (users and suppliers see their own)
  // ═══════════════════════════════════════════════════════════════════════
  PAYMENTS: {
    MINE: "/payments/me",
    /** Fresh Stripe invoice / receipt links for one payment (owner or admin). */
    LINKS: (paymentId) => `/payments/${paymentId}/links`,
  },

  // ═══════════════════════════════════════════════════════════════════════
  // Admin
  // ═══════════════════════════════════════════════════════════════════════
  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    STATISTICS: "/admin/statistics",

    PAYMENTS: {
      LIST: "/admin/payments",
      SYNC: "/admin/payments/sync",
    },

    SETTINGS: "/admin/settings",
    SETTING: (key) => `/admin/settings/${key}`,
    SUBSCRIPTION_PLANS: "/admin/subscriptions/plans",

    USERS: {
      LIST: "/users",
      DETAILS: (userId) => `/users/${userId}`,
      STATUS: (userId) => `/users/${userId}/status`,
      CONTENT: (userId) => `/users/${userId}/content`,
    },

    BLOGS: {
      LIST: "/blogs",
      CREATE: "/blogs",
      BY_SLUG: (slug) => `/blogs/${slug}`,
      UPDATE: (blogId) => `/blogs/${blogId}`,
      DELETE: (blogId) => `/blogs/${blogId}`,
    },

    REPORTS: {
      LIST: "/reports",
      STATS: "/reports/stats",
      DETAILS: (reportId) => `/reports/${reportId}`,
      STATUS: (reportId) => `/reports/${reportId}/status`,
      MODERATE: (reportId) => `/reports/${reportId}/moderate`,
    },

    ADVERTISEMENTS: {
      LIST: "/advertisements",
      DETAILS: (adId) => `/advertisements/${adId}`,
      REVIEW: (adId) => `/advertisements/${adId}/review`,
    },

    MARKETPLACE: {
      LIST: "/marketplace",
      DETAILS: (listingId) => `/marketplace/${listingId}`,
      DELETE: (listingId) => `/marketplace/${listingId}`,
    },

    SURPLUS: {
      LIST: "/surplus",
      DETAILS: (listingId) => `/surplus/${listingId}`,
      DELETE: (listingId) => `/surplus/${listingId}`,
    },

    RECRUITMENT: {
      LIST: "/recruitment",
      DETAILS: (jobId) => `/recruitment/${jobId}`,
      APPLICATIONS: (jobId) => `/recruitment/${jobId}/applications`,
      DELETE: (jobId) => `/recruitment/${jobId}`,
    },

    GENERAL: {
      LIST: "/general",
      DETAILS: (postId) => `/general/${postId}`,
      DELETE: (postId) => `/general/${postId}`,
    },

    MESSAGES: {
      LIST: "/admin/messages",
      DETAILS: (conversationId) => `/admin/messages/${conversationId}`,
      THREAD: (conversationId) => `/admin/messages/${conversationId}/messages`,
      DELETE_MESSAGE: (conversationId, messageId) =>
        `/admin/messages/${conversationId}/messages/${messageId}`,
      DELETE: (conversationId) => `/admin/messages/${conversationId}`,
    },

    /** Profile endpoints the admin panel also uses */
    PROFILE: {
      ME: "/users/me",
      UPDATE: "/users/me",
      CHANGE_PASSWORD: "/users/me/password",
    },

    UPLOADS: {
      SINGLE: "/uploads",
    },
  },

  // ═══════════════════════════════════════════════════════════════════════
  // Supplier
  // ═══════════════════════════════════════════════════════════════════════
  SUPPLIER: {
    ADVERTISEMENTS: {
      LIST: "/advertisements",
      CREATE: "/advertisements",
      PRICING: "/advertisements/pricing",
      ACTIVE: "/advertisements/active",
      DETAILS: (adId) => `/advertisements/${adId}`,
      UPDATE: (adId) => `/advertisements/${adId}`,
      DELETE: (adId) => `/advertisements/${adId}`,
      CANCEL: (adId) => `/advertisements/${adId}/cancel`,
      CHECKOUT: (adId) => `/advertisements/${adId}/checkout`,
      CHECKOUT_CONFIRM: (adId) => `/advertisements/${adId}/checkout/confirm`,
      CTA: (adId) => `/advertisements/${adId}/cta`,
      TRACK: (adId, metric) => `/advertisements/${adId}/track/${metric}`,
    },

    MARKETPLACE: {
      LIST: "/marketplace",
      CREATE: "/marketplace",
      DETAILS: (listingId) => `/marketplace/${listingId}`,
      UPDATE: (listingId) => `/marketplace/${listingId}`,
      DELETE: (listingId) => `/marketplace/${listingId}`,
    },

    RECRUITMENT: {
      LIST: "/recruitment",
      CREATE: "/recruitment",
      DETAILS: (jobId) => `/recruitment/${jobId}`,
      UPDATE: (jobId) => `/recruitment/${jobId}`,
      DELETE: (jobId) => `/recruitment/${jobId}`,
      APPLY: (jobId) => `/recruitment/${jobId}/apply`,
      APPLICATIONS: (jobId) => `/recruitment/${jobId}/applications`,
      MY_APPLICATIONS: "/recruitment/applications/me",
      NEW_APPLICATION_COUNTS: "/recruitment/applications/new-count",
    },

    GENERAL: {
      LIST: "/general",
      CREATE: "/general",
      DETAILS: (postId) => `/general/${postId}`,
      UPDATE: (postId) => `/general/${postId}`,
      DELETE: (postId) => `/general/${postId}`,
    },

    BLOGS: {
      LIST: "/blogs",
      DETAILS: (slug) => `/blogs/${slug}`,
    },

    NOTIFICATIONS: {
      LIST: "/notifications",
      READ_ALL: "/notifications/read-all",
      READ: (notificationId) => `/notifications/${notificationId}/read`,
      DELETE: (notificationId) => `/notifications/${notificationId}`,
    },

    CONTACTS: {
      LIST: "/contacts",
      DETAILS: (contactId) => `/contacts/${contactId}`,
      REQUEST: "/contacts/request",
      ACCEPT: (connectionId) => `/contacts/${connectionId}/accept`,
      DECLINE: (connectionId) => `/contacts/${connectionId}/decline`,
      REMOVE: (connectionId) => `/contacts/${connectionId}`,
    },

    PROFILE: {
      ME: "/users/me",
      UPDATE: "/users/me",
      CHANGE_PASSWORD: "/users/me/password",
    },

    UPLOADS: {
      SINGLE: "/uploads",
      MULTIPLE: "/uploads/multiple",
    },
  },

  // ═══════════════════════════════════════════════════════════════════════
  // User (customer)
  // ═══════════════════════════════════════════════════════════════════════
  USER: {
    PROFILE: {
      ME: "/users/me",
      UPDATE: "/users/me",
      CHANGE_PASSWORD: "/users/me/password",
      DETAILS: (userId) => `/users/${userId}`,
    },

    FEED: {
      LIST: "/feed",
      CREATE: "/feed",
      DETAILS: (postId) => `/feed/${postId}`,
      UPDATE: (postId) => `/feed/${postId}`,
      DELETE: (postId) => `/feed/${postId}`,
      COMMENTS: (postId) => `/feed/${postId}/comments`,
      COMMENT: (postId, commentId) => `/feed/${postId}/comments/${commentId}`,
      COMMENT_LIKE: (postId, commentId) =>
        `/feed/${postId}/comments/${commentId}/like`,
      REACTIONS: (postId) => `/feed/${postId}/reactions`,
      REPOST: (postId) => `/feed/${postId}/repost`,
      SHARE: (postId) => `/feed/${postId}/share`,
    },

    CONTACTS: {
      LIST: "/contacts",
      DETAILS: (connectionId) => `/contacts/${connectionId}`,
      REQUEST: "/contacts/request",
      ACCEPT: (connectionId) => `/contacts/${connectionId}/accept`,
      DECLINE: (connectionId) => `/contacts/${connectionId}/decline`,
      REMOVE: (connectionId) => `/contacts/${connectionId}`,
    },

    MARKETPLACE: {
      LIST: "/marketplace",
      CREATE: "/marketplace",
      DETAILS: (listingId) => `/marketplace/${listingId}`,
      UPDATE: (listingId) => `/marketplace/${listingId}`,
      DELETE: (listingId) => `/marketplace/${listingId}`,
      SAVE: (listingId) => `/marketplace/${listingId}/save`,
      ENQUIRE: (listingId) => `/marketplace/${listingId}/enquire`,
    },

    SURPLUS: {
      LIST: "/surplus",
      CREATE: "/surplus",
      DETAILS: (listingId) => `/surplus/${listingId}`,
      UPDATE: (listingId) => `/surplus/${listingId}`,
      DELETE: (listingId) => `/surplus/${listingId}`,
      PURGE: (listingId) => `/surplus/${listingId}/permanent`,
      SAVE: (listingId) => `/surplus/${listingId}/save`,
      ENQUIRE: (listingId) => `/surplus/${listingId}/enquire`,
      IMPORT: "/surplus/import",
      IMPORT_TEMPLATE: "/surplus/import/template",
    },

    RECRUITMENT: {
      LIST: "/recruitment",
      CREATE: "/recruitment",
      DETAILS: (jobId) => `/recruitment/${jobId}`,
      UPDATE: (jobId) => `/recruitment/${jobId}`,
      DELETE: (jobId) => `/recruitment/${jobId}`,
      APPLY: (jobId) => `/recruitment/${jobId}/apply`,
      APPLICATIONS: (jobId) => `/recruitment/${jobId}/applications`,
      MY_APPLICATIONS: "/recruitment/applications/me",
      NEW_APPLICATION_COUNTS: "/recruitment/applications/new-count",
    },

    GENERAL: {
      LIST: "/general",
      CREATE: "/general",
      DETAILS: (postId) => `/general/${postId}`,
      UPDATE: (postId) => `/general/${postId}`,
      DELETE: (postId) => `/general/${postId}`,
    },

    BLOGS: {
      LIST: "/blogs",
      DETAILS: (slug) => `/blogs/${slug}`,
    },

    NOTIFICATIONS: {
      LIST: "/notifications",
      READ_ALL: "/notifications/read-all",
      READ: (notificationId) => `/notifications/${notificationId}/read`,
      DELETE: (notificationId) => `/notifications/${notificationId}`,
    },

    ADVERTISEMENTS: {
      ACTIVE: "/advertisements/active",
      CTA: (adId) => `/advertisements/${adId}/cta`,
      TRACK: (adId, metric) => `/advertisements/${adId}/track/${metric}`,
    },

    REPORTS: {
      CREATE: "/reports",
      MINE: "/reports/me",
    },

    SEARCH: "/search",

    SUBSCRIPTIONS: {
      ME: "/subscriptions/me",
      /** Per-feature access decisions for the signed-in account (backend entitlement policy). */
      ENTITLEMENTS: "/subscriptions/entitlements",
      SUBSCRIBE: "/subscriptions/subscribe",
      CHANGE_PLAN: "/subscriptions/change-plan",
      CONFIRM_CHECKOUT: "/subscriptions/confirm-checkout",
      CANCEL: "/subscriptions/cancel",
      /** Undo a scheduled cancellation (no body). */
      RESUME: "/subscriptions/resume",
      /** Stripe Customer Portal session for the signed-in account (no body; returns `{ url }`). */
      BILLING_PORTAL: "/subscriptions/billing-portal",
    },

    UPLOADS: {
      SINGLE: "/uploads",
      MULTIPLE: "/uploads/multiple",
    },
  },
};

export default API_ENDPOINTS;
