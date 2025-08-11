"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ModernProgressBar } from "@/components/ui/ModernProgressBar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, RotateCcw } from "lucide-react"

export default function ProgressBarDemoPage() {
  const [progress, setProgress] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [demoProgress, setDemoProgress] = useState(65)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning && progress < 100) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsRunning(false)
            return 100
          }
          return prev + 1
        })
      }, 100)
    }
    return () => clearInterval(interval)
  }, [isRunning, progress])

  const handleStart = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleReset = () => {
    setProgress(0)
    setIsRunning(false)
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Modern Progress Bar Demo</h1>
        <p className="text-gray-600">Showcasing all variants and features of the new progress bar component</p>
      </div>

      {/* Interactive Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Interactive Demo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Button onClick={handleStart} disabled={isRunning || progress >= 100}>
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
            <Button variant="outline" onClick={handlePause} disabled={!isRunning}>
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Badge variant={progress >= 100 ? "default" : "secondary"}>
              {progress >= 100 ? "Complete" : "Running"}
            </Badge>
          </div>
          
          <ModernProgressBar
            value={progress}
            max={100}
            variant={progress >= 100 ? "success" : "primary"}
            size="lg"
            showAnimation={true}
            showLabel={true}
            label="Interactive Progress"
            showPercentage={true}
            showIcon={true}
            status={progress >= 100 ? "success" : "loading"}
            animated={true}
            striped={true}
          />
        </CardContent>
      </Card>

      {/* Variants Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Progress Bar Variants</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-medium">Default Variant</h3>
              <ModernProgressBar
                value={75}
                max={100}
                variant="default"
                size="md"
                showAnimation={true}
                showLabel={true}
                label="Default Progress"
                showPercentage={true}
                animated={true}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Success Variant</h3>
              <ModernProgressBar
                value={100}
                max={100}
                variant="success"
                size="md"
                showAnimation={false}
                showLabel={true}
                label="Success Progress"
                showPercentage={true}
                showIcon={true}
                status="success"
                animated={false}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Warning Variant</h3>
              <ModernProgressBar
                value={60}
                max={100}
                variant="warning"
                size="md"
                showAnimation={true}
                showLabel={true}
                label="Warning Progress"
                showPercentage={true}
                animated={true}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Error Variant</h3>
              <ModernProgressBar
                value={30}
                max={100}
                variant="error"
                size="md"
                showAnimation={true}
                showLabel={true}
                label="Error Progress"
                showPercentage={true}
                showIcon={true}
                status="error"
                animated={true}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Info Variant</h3>
              <ModernProgressBar
                value={45}
                max={100}
                variant="info"
                size="md"
                showAnimation={true}
                showLabel={true}
                label="Info Progress"
                showPercentage={true}
                animated={true}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Primary Variant</h3>
              <ModernProgressBar
                value={85}
                max={100}
                variant="primary"
                size="md"
                showAnimation={true}
                showLabel={true}
                label="Primary Progress"
                showPercentage={true}
                animated={true}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sizes Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Progress Bar Sizes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium">Small Size</h3>
            <ModernProgressBar
              value={demoProgress}
              max={100}
              variant="default"
              size="sm"
              showAnimation={true}
              showLabel={true}
              label="Small Progress Bar"
              showPercentage={true}
              animated={true}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Medium Size (Default)</h3>
            <ModernProgressBar
              value={demoProgress}
              max={100}
              variant="default"
              size="md"
              showAnimation={true}
              showLabel={true}
              label="Medium Progress Bar"
              showPercentage={true}
              animated={true}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Large Size</h3>
            <ModernProgressBar
              value={demoProgress}
              max={100}
              variant="default"
              size="lg"
              showAnimation={true}
              showLabel={true}
              label="Large Progress Bar"
              showPercentage={true}
              animated={true}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Extra Large Size</h3>
            <ModernProgressBar
              value={demoProgress}
              max={100}
              variant="default"
              size="xl"
              showAnimation={true}
              showLabel={true}
              label="Extra Large Progress Bar"
              showPercentage={true}
              animated={true}
            />
          </div>
        </CardContent>
      </Card>

      {/* Features Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Progress Bar Features</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-medium">With Stripes</h3>
              <ModernProgressBar
                value={70}
                max={100}
                variant="primary"
                size="md"
                showAnimation={true}
                showLabel={true}
                label="Striped Progress"
                showPercentage={true}
                animated={true}
                striped={true}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Without Animation</h3>
              <ModernProgressBar
                value={70}
                max={100}
                variant="primary"
                size="md"
                showAnimation={false}
                showLabel={true}
                label="Static Progress"
                showPercentage={true}
                animated={false}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">With Icon</h3>
              <ModernProgressBar
                value={70}
                max={100}
                variant="info"
                size="md"
                showAnimation={true}
                showLabel={true}
                label="Progress with Icon"
                showPercentage={true}
                showIcon={true}
                status="loading"
                animated={true}
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Minimal Style</h3>
              <ModernProgressBar
                value={70}
                max={100}
                variant="default"
                size="md"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            </div>
          </div>
        </CardContent>
      </Card>

             {/* Sparkling Effect Demo */}
       <Card>
         <CardHeader>
           <CardTitle>✨ Sparkling Completion Effect</CardTitle>
         </CardHeader>
         <CardContent className="space-y-6">
           <div className="space-y-4">
             <h3 className="font-medium">Watch the Magic! (100% Complete)</h3>
             <ModernProgressBar
               value={100}
               max={100}
               variant="success"
               size="lg"
               showAnimation={true}
               showLabel={true}
               label="Task Completed Successfully ✨"
               showPercentage={true}
               showIcon={true}
               status="success"
               animated={true}
             />
             <p className="text-sm text-gray-600">
               When progress reaches 100%, the progress bar shows a beautiful sparkling effect with:
               <br />• Multiple colored sparkles (white, yellow, blue, pink)
               <br />• Star-shaped sparkles with custom animations
               <br />• Floating bounce effects
               <br />• Success pulse and glow effects
             </p>
           </div>
         </CardContent>
       </Card>

       {/* Real-world Examples */}
       <Card>
         <CardHeader>
           <CardTitle>Real-world Examples</CardTitle>
         </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium">File Upload Progress</h3>
            <ModernProgressBar
              value={45}
              max={100}
              variant="primary"
              size="md"
              showAnimation={true}
              showLabel={true}
              label="Uploading file.zip"
              showPercentage={true}
              showIcon={true}
              status="loading"
              animated={true}
              striped={true}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Data Processing</h3>
            <ModernProgressBar
              value={78}
              max={100}
              variant="info"
              size="md"
              showAnimation={true}
              showLabel={true}
              label="Processing 1,234 records"
              showPercentage={true}
              showIcon={true}
              status="loading"
              animated={true}
              striped={true}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Campaign Progress (Complete with Sparkles!)</h3>
            <ModernProgressBar
              value={100}
              max={100}
              variant="success"
              size="md"
              showAnimation={true}
              showLabel={true}
              label="Campaign Complete ✨"
              showPercentage={true}
              showIcon={true}
              status="success"
              animated={true}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Error State</h3>
            <ModernProgressBar
              value={35}
              max={100}
              variant="error"
              size="md"
              showAnimation={false}
              showLabel={true}
              label="Upload Failed"
              showPercentage={true}
              showIcon={true}
              status="error"
              animated={false}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 