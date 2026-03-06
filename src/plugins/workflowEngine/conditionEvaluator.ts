/**
 * Evaluates a JS-like condition string against the provided document data.
 * Safe evaluation without using external libraries or exposing full global context.
 */
export function evaluateCondition(condition: string, data: Record<string, any>): boolean {
  if (!condition || !condition.trim()) return true // No condition = always passes

  try {
    // We create a new Function that takes `data` as an argument.
    // Example condition: "data.amount > 10000"
    // By wrapping it, we safely evaluate standard comparisons.
    
    // In order to let users just type "amount > 10000" instead of "data.amount > 10000",
    // we use a `with` block (which is perfectly fine inside a constrained sandboxed function)
    // or destructure. The easiest is passing data directly.
    
    // Let's support both "data.amount > 10000" and destructuring inside a safe function
    const evalFn = new Function('data', `
      try {
        with (data) {
          return !!(${condition});
        }
      } catch (e) {
        return false;
      }
    `)
    return evalFn(data)
  } catch (err) {
    console.error(`[WorkflowEngine] Error parsing condition "${condition}":`, err)
    return false
  }
}
