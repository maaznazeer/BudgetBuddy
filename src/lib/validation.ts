/**
 * Security and Validation Utilities
 * 
 * This file contains validation functions to ensure data integrity
 * and prevent malicious input.
 */

/**
 * Validates and sanitizes amount values
 */
export function validateAmount(amount: string | number): number | null {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount)) {
    return null;
  }
  
  if (numAmount < 0) {
    return null;
  }
  
  if (numAmount > 999999999) {
    return null;
  }
  
  // Round to 2 decimal places
  return Math.round(numAmount * 100) / 100;
}

/**
 * Validates string length and content
 */
export function validateString(str: string, maxLength: number, minLength: number = 1): string | null {
  if (typeof str !== 'string') {
    return null;
  }
  
  const trimmed = str.trim();
  
  if (trimmed.length < minLength || trimmed.length > maxLength) {
    return null;
  }
  
  // Remove potentially dangerous characters
  const sanitized = trimmed.replace(/[<>]/g, '');
  
  return sanitized;
}

/**
 * Validates date string
 */
export function validateDate(dateString: string): Date | null {
  if (!dateString) {
    return null;
  }
  
  const date = new Date(dateString);
  
  if (isNaN(date.getTime())) {
    return null;
  }
  
  // Don't allow future dates beyond reasonable limit (e.g., 10 years)
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 10);
  
  if (date > maxDate) {
    return null;
  }
  
  // Don't allow dates too far in the past (e.g., before 1900)
  const minDate = new Date('1900-01-01');
  if (date < minDate) {
    return null;
  }
  
  return date;
}

/**
 * Validates category values
 */
export function validateCategory(category: string): string | null {
  const allowedCategories = [
    'food', 'transport', 'shopping', 'accessories', 
    'gifts', 'utilities', 'entertainment', 'healthcare', 
    'education', 'other'
  ];
  
  if (allowedCategories.includes(category)) {
    return category;
  }
  
  return null;
}

/**
 * Validates status values for salary
 */
export function validateSalaryStatus(status: string): string | null {
  const allowedStatuses = ['Received', 'Pending', 'Processing'];
  
  if (allowedStatuses.includes(status)) {
    return status;
  }
  
  return null;
}

/**
 * Validates status values for freelance
 */
export function validateFreelanceStatus(status: string): string | null {
  const allowedStatuses = ['paid', 'pending', 'invoiced'];
  
  if (allowedStatuses.includes(status)) {
    return status;
  }
  
  return null;
}

/**
 * Validates investment category
 */
export function validateInvestmentCategory(category: string): string | null {
  const allowedCategories = [
    'equity', 'income', 'balanced', 'money', 
    'islamic', 'index', 'other'
  ];
  
  if (allowedCategories.includes(category)) {
    return category;
  }
  
  return null;
}

/**
 * Sanitizes user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }
  
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .trim()
    .slice(0, 1000); // Limit length
}

