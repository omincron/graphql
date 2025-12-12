// GraphQL Query Module

const GRAPHQL_ENDPOINT = "/api/graphql";

/**
 * Execute a GraphQL query
 */
async function executeQuery(query, variables = {}) {
  try {
    const headers = getAuthHeaders();

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        query: query,
        variables: variables,
      }),
    });

    if (!response.ok) {
      throw new Error(`GraphQL request failed: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.errors) {
      console.error("GraphQL errors:", data.errors);
      throw new Error(data.errors[0].message || "GraphQL query failed");
    }

    return data.data;
  } catch (error) {
    console.error("Query error:", error);
    throw error;
  }
}

/**
 * Get user information
 */
async function getUserInfo() {
  const query = `
        query {
            user {
                id
                login
            }
        }
    `;

  const data = await executeQuery(query);
  return data.user ? data.user[0] : null;
}

/**
 * Get total XP for the user (filtered by event path)
 */
async function getTotalXP() {
  const query = `
    query {
      transaction_aggregate(where: {type: {_eq: "xp"}, event: {path: {_ilike: "/athens/div-01"}}}) {
        aggregate {
          sum {
            amount
          }
        }
      }
    }
  `;

  const data = await executeQuery(query);
  const total = data.transaction_aggregate?.aggregate?.sum?.amount || 0;
  return total;
}

/**
 * Get XP transactions over time (for charting)
 */
async function getXPOverTime() {
  const query = `
    query {
      transaction(
        where: {type: {_eq: "xp"}, event: {path: {_ilike: "/athens/div-01"}}}
        order_by: [{createdAt: asc}]
      ) {
        amount
        createdAt
      }
    }
  `;

  const data = await executeQuery(query);
  return data.transaction || [];
}

/**
 * Get user grades and progress
 */
async function getUserGrades() {
  const query = `
    query {
      progress(
        where: {event: {path: {_ilike: "/athens/div-01"}}}
        order_by: [{createdAt: desc}]
        limit: 10
      ) {
        grade
        objectId
        createdAt
        object {
          name
        }
      }
    }
  `;

  const data = await executeQuery(query);
  return data.progress || [];
}

/**
 * Get project results (pass/fail)
 */
async function getProjectResults() {
  const query = `
    query {
      result(
        where: {event: {path: {_ilike: "/athens/div-01"}}}
        order_by: [{createdAt: desc}]
        limit: 100
      ) {
        id
        grade
        objectId
        createdAt
        object {
          name
          type
        }
      }
    }
  `;

  const data = await executeQuery(query);
  return data.result || [];
}

/**
 * Get audit ratio (audits done vs audits received)
 */
async function getAuditRatio() {
  const query = `
    query {
      audit_up: transaction_aggregate(where: {type: {_eq: "up"}, event: {path: {_ilike: "/athens/div-01"}}}) {
        aggregate {
          sum {
            amount
          }
        }
      }
      audit_down: transaction_aggregate(where: {type: {_eq: "down"}, event: {path: {_ilike: "/athens/div-01"}}}) {
        aggregate {
          sum {
            amount
          }
        }
      }
    }
  `;

  const data = await executeQuery(query);

  const upTotal = data.audit_up?.aggregate?.sum?.amount || 0;
  const downTotal = data.audit_down?.aggregate?.sum?.amount || 0;

  return downTotal > 0 ? upTotal / downTotal : 0;
}

/**
 * Get user's skill information from transactions
 */
async function getUserSkills(userId) {
  const query = `
    query ($userId: Int!) {
      user: user_by_pk(id: $userId) {
        id
        login
        transactions(
          order_by: [{ type: asc }]
          where: {
            userId: { _eq: $userId }
            type: { _like: "skill_%" }
          }
        ) {
          type
          amount
        }
      }
    }
  `;

  try {
    const data = await executeQuery(query, { userId: userId });
    if (data.user && data.user.transactions) {
      return {
        skillTypes: [],
        userSkills: data.user.transactions.map((t) => ({
          skillName: t.type.replace("skill_", "").replace(/_/g, " "),
          skillLevel: t.amount,
        })),
      };
    }
    return { skillTypes: [], userSkills: [] };
  } catch (error) {
    console.warn("Skills query error:", error);
    return { skillTypes: [], userSkills: [] };
  }
}
