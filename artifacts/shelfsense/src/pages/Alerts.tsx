import React from "react";
import { useListAlerts, useMarkAlertRead, getListAlertsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, Check, AlertTriangle, Info } from "lucide-react";

export default function Alerts() {
  const { data, isLoading } = useListAlerts();
  const queryClient = useQueryClient();
  const markRead = useMarkAlertRead();

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
      }
    });
  };

  const getSeverityColor = (sev: string) => {
    switch(sev) {
      case "critical": return "bg-destructive/10 text-destructive border-destructive/20";
      case "warning": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default: return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    }
  };

  const getIcon = (sev: string) => {
    switch(sev) {
      case "critical": return <AlertTriangle className="w-5 h-5 text-destructive" />;
      case "warning": return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Alert Center</h1>
      </div>

      <div className="space-y-4">
        {isLoading ? <div>Loading...</div> : data?.map((alert) => (
          <Card key={alert.id} className={alert.isRead ? "opacity-60" : ""}>
            <CardContent className="p-4 flex gap-4 items-start">
              <div className="mt-1">
                {getIcon(alert.severity)}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{alert.message}</p>
                  <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                    {alert.severity}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {alert.type.replace("_", " ")}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{new Date(alert.createdAt).toLocaleString()}</span>
                  {alert.productName && (
                    <>
                      <span>•</span>
                      <span>Product: {alert.productName}</span>
                    </>
                  )}
                </div>
              </div>
              {!alert.isRead && (
                <Button variant="ghost" size="icon" onClick={() => handleMarkRead(alert.id)}>
                  <Check className="w-4 h-4" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
        {data?.length === 0 && (
          <div className="text-center p-12 text-muted-foreground border rounded-lg border-dashed">
            <Bell className="w-8 h-8 mx-auto mb-4 opacity-50" />
            <p>No alerts at this time.</p>
          </div>
        )}
      </div>
    </div>
  );
}
