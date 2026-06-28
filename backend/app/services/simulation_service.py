import math

from app.schemas.models import BepRequest, BepResult


def calculate_bep(payload: BepRequest) -> BepResult:
  if payload.materialCostRate >= 1:
    raise ValueError("materialCostRate는 1보다 작아야 합니다.")

  monthly_sales = payload.avgPrice * payload.expectedCustomersPerDay * payload.openDays
  fixed_cost = (payload.rent + payload.maintenanceFee + payload.laborCost + payload.otherFixedCost) * 10000
  variable_cost = monthly_sales * payload.materialCostRate
  expected_profit = monthly_sales - fixed_cost - variable_cost
  bep_sales = fixed_cost / (1 - payload.materialCostRate)
  bep_customers_per_day = bep_sales / payload.avgPrice / payload.openDays
  initial_cost = (payload.deposit + payload.premium + payload.interiorCost) * 10000
  profit_margin = (expected_profit / monthly_sales) * 100 if monthly_sales else 0

  return BepResult(
    monthlySales=round(monthly_sales),
    fixedCost=round(fixed_cost),
    variableCost=round(variable_cost),
    expectedProfit=round(expected_profit),
    bepSales=round(bep_sales),
    bepCustomersPerDay=math.ceil(bep_customers_per_day),
    initialCost=round(initial_cost),
    profitMargin=round(profit_margin, 1),
  )
