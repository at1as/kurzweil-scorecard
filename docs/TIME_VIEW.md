# Target-year comparison

The Story compares the same scored population by target year and by field. In v0.6, 60 of the 65 due predictions targeted 2009 (38) or 2019 (22).

| Target year | Predictions | On time | Late | Partial | Missed |
| ----------- | ----------: | ------: | ---: | ------: | -----: |
| 1998        |           1 |       1 |    0 |       0 |      0 |
| 2009        |          38 |      13 |    9 |      11 |      5 |
| 2010        |           3 |       1 |    2 |       0 |      0 |
| 2019        |          22 |       3 |    0 |       9 |     10 |
| 2026        |           1 |       0 |    0 |       1 |      0 |

The table shows Balanced counts after the January 2, 2027 review of K036. All other outcomes retain the October 15, 2026 audit date. The interface derives its values from the records.

## Chart choice

Stacked columns show composition and sample size together. Counts are the default so a single prediction does not look equivalent to a group of 38. The percentage view makes composition easier to compare; every column retains its sample size. The x-axis contains target-year groups with equal spacing, explicitly labeled as such. It is not a continuous time series and has no interpolating line.

Selecting a column opens that year's records below the chart, grouped by judgment. Their links use the evidence panel, keeping the chart and selected year in place. A close control restores focus to the year button. The count/percentage choice and selected year are local presentation state; the reading persists in the existing URL parameter. All three readings use the same 65 eligible forecasts in v0.6.

Field and year comparisons share `StoryComparisonProvider`. `targetYearResults` regroups the field chart's exact eligible records, so the chart cannot quietly introduce a second denominator. Future and undated forecasts remain outside it. K036 is the only forecast in the 2026 column and counts as Partial in all three readings. Both interpretation controls update the same state, including the optional collection breakdown below the year chart. That disclosure defaults to prediction type, and its outcome counts and ledger links use the selected reading.

## Why there is no drift regression or extrapolation

The v0.6 timing inventory has two `EXACT_EVENT` records, 27 `DOCUMENTED_BY` records, one `EDITORIAL_ERA_BOUND` record and 51 `UNESTABLISHED` records. K051 now uses the 2017 NAND shipment evidence. K006 retains the approximate market date. One of the dated events (chess) retains a −3 to −1 year range because the source deadlines differ. The other (K033) has the measured +4-year delay. One documented-by record is undated and earns no deadline credit.

A documented-by year gives the latest possible date of arrival. The actual event may have happened earlier. Plotting all such years as exact drift would invent precision. A still-unfulfilled forecast has no completed delay. Its overdue duration cannot be averaged with observed completion times as though it had arrived.

The older groups have had more time to realize their forecasts, and the groups cover different topics and criteria. This selected collection is not a representative sequence of comparable experiments. A line fitted through the target-year results would therefore give a misleading impression of a forecast about future accuracy.

A later timing view could display explicit event dates, completion intervals and still-open observations separately. That would first need more supported first-achievement dates or bounded intervals and a defined source population. The current chart makes no extrapolation and changes no imported assessment.

## Validation

Unit checks compare every plotted ID against the eligible population in all three readings (and the retained research helper's common cohort), protect the 2009/2019 counts, and verify inclusion of K036 after its deadline. Browser checks cover both axes, shared controls, URL reloads, evidence focus restoration, expanded records, mobile layout and automated accessibility.
