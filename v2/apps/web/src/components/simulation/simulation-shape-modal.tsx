"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DistributionShape,
  defaultDistShape,
  getDistributionChartData,
  DistributionParams,
  DistributionChartPreview,
} from "@/components/shared/distribution-chart";

/**
 * Distribution parameter editor modal.
 * Shows chart preview + editable parameters for a selected distribution.
 * Chart logic lives in shared/distribution-chart.tsx.
 */

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The distribution type name */
  distributionName: string;
  /** The distribution parameters */
  distributionShape: DistributionShape | null;
  /** Called with updated shape on save */
  onSave: (shape: DistributionShape) => void;
  /** Called when user clicks "Back" to return to edit-variable */
  onBack: () => void;
}

export function SimulationShapeModal({
  open,
  onOpenChange,
  distributionName,
  distributionShape,
  onSave,
  onBack,
}: Props) {
  const [min, setMin] = useState<number | string>(0);
  const [max, setMax] = useState<number | string>(0);
  const [mean, setMean] = useState<number | string>(0);
  const [stDev, setStDev] = useState<number | string>(0);
  const [rate, setRate] = useState<number | string>(0);
  const [mode, setMode] = useState<number | string>(0);
  const [lamda, setLamda] = useState<number | string>(0);
  const [trials, setTrials] = useState<number | string>(0);
  const [probability, setProbability] = useState<number | string>(0);
  const [form, setForm] = useState<number | string>(0);
  const [scale, setScale] = useState<number | string>(0);
  const [alpha, setAlpha] = useState<number | string>(0);
  const [beta, setBeta] = useState<number | string>(0);
  const [success, setSuccess] = useState<number | string>(0);
  const [population, setPopulation] = useState<number | string>(0);
  const [type, setType] = useState<string>("static");

  const [chartKey, setChartKey] = useState(0);

  // Loads data from localStorage (v2: from props)
  useEffect(() => {
    if (open && distributionShape) {
      setMin(distributionShape.min ?? 0);
      setMax(distributionShape.max ?? 0);
      setMean(distributionShape.mean ?? 0);
      setStDev(distributionShape.stDev ?? 0);
      setRate(distributionShape.rate ?? 0);
      setMode(distributionShape.mode ?? 0);
      setLamda(distributionShape.lamda ?? 0);
      setTrials(distributionShape.trials ?? 0);
      setProbability(distributionShape.probability ?? 0);
      setForm(distributionShape.form ?? 0);
      setScale(distributionShape.scale ?? 0);
      setAlpha(distributionShape.alpha ?? 0);
      setBeta(distributionShape.beta ?? 0);
      setSuccess(distributionShape.success ?? 0);
      setPopulation(distributionShape.population ?? 0);
      setType(distributionShape.type ?? "static");
      setChartKey((k) => k + 1);
    } else if (open && !distributionShape) {
      setMin(0);
      setMax(0);
      setMean(0);
      setStDev(0);
      setRate(0);
      setMode(0);
      setLamda(0);
      setTrials(0);
      setProbability(0);
      setForm(0);
      setScale(0);
      setAlpha(0);
      setBeta(0);
      setSuccess(0);
      setPopulation(0);
      setType("static");
      setChartKey((k) => k + 1);
    }
  }, [open, distributionShape]);

  /**
   * Build current DistributionShape from local state.
   * Used for chart preview and for save().
   */
  function buildCurrentShape(): DistributionShape {
    return {
      name: distributionName,
      min: +min || 0,
      max: +max || 0,
      mean: +mean || 0,
      stDev: +stDev || 0,
      rate: +rate || 0,
      mode: +mode || 0,
      lamda: +lamda || 0,
      trials: +trials || 0,
      probability: +probability || 0,
      form: +form || 0,
      scale: +scale || 0,
      alpha: +alpha || 0,
      beta: +beta || 0,
      success: +success || 0,
      population: +population || 0,
      type,
    };
  }

  /**
   * Writes formShape to localStorage, sets route = 'save',
   * resets min/max/stDev, closes modal.
   */
  function handleSave() {
    const formShape = buildCurrentShape();

    onSave(formShape);

    setMin(0);
    setMax(0);
    setStDev(0);

    onOpenChange(false);
  }

  /**
   * Closes modal and goes back to edit-variable.
   */
  function handleBack() {
    onBack();
    onOpenChange(false);
  }

  /**
   * In v2: update local state and increment chartKey.
   */
  function handleParamChange(key: keyof DistributionShape, value: string) {
    switch (key) {
      case "min":
        setMin(value);
        break;
      case "max":
        setMax(value);
        break;
      case "mean":
        setMean(value);
        break;
      case "stDev":
        setStDev(value);
        break;
      case "rate":
        setRate(value);
        break;
      case "mode":
        setMode(value);
        break;
      case "lamda":
        setLamda(value);
        break;
      case "trials":
        setTrials(value);
        break;
      case "probability":
        setProbability(value);
        break;
      case "form":
        setForm(value);
        break;
      case "scale":
        setScale(value);
        break;
      case "alpha":
        setAlpha(value);
        break;
      case "beta":
        setBeta(value);
        break;
      case "success":
        setSuccess(value);
        break;
      case "population":
        setPopulation(value);
        break;
      default:
        break;
    }
    setChartKey((k) => k + 1);
  }

  // Build shape for chart rendering
  const currentShape = buildCurrentShape();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Distribution {distributionName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground font-normal">
            Simulation based on the number of units sold.
          </p>

          <DistributionChartPreview dist={currentShape} chartKey={chartKey} />

          <DistributionParams dist={currentShape} onChange={handleParamChange} />
        </div>

        <DialogFooter>
          <div className="flex justify-between w-full gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleBack}
            >
              Back
            </Button>

            <Button
              type="button"
              className="flex-1 bg-[#000f55] text-white hover:bg-[#000f55]/90"
              onClick={handleSave}
            >
              Save
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
