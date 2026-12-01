import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { PageLoader } from "@/components/PageLoader";

export default function CalendarPage() {
    const { data: subscriptions, isLoading } = useSubscriptions();
    const [date, setDate] = useState<Date | undefined>(new Date());

    const allSubscriptions = subscriptions?.pages.flatMap((page) => page.data) || [];
    const parsedSubscriptions = allSubscriptions.map(sub => ({
        ...sub,
        parsedDate: new Date(sub.renewalDate)
    }));

    // Filter subscriptions for filter selected date or upcoming
    const selectedDateSubs = date
        ? parsedSubscriptions.filter(sub =>
            sub.parsedDate.getDate() === date.getDate() &&
            sub.parsedDate.getMonth() === date.getMonth() &&
            sub.parsedDate.getFullYear() === date.getFullYear()
        )
        : [];

    const upcomingSubs = parsedSubscriptions
        .filter(sub => sub.parsedDate >= new Date())
        .sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime())
        .slice(0, 3);

    if (isLoading) {
        return <PageLoader message="Loading calendar..." />;
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
                {/* Header */}
                <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Calendar</h1>
                        <p className="text-sm text-muted-foreground mt-0.5">
                            Visualize upcoming renewal dates and payment milestones.
                        </p>
                    </div>
                    <Button size="sm" className="h-10 px-4 font-semibold gap-2 self-start sm:self-auto">
                        <Plus className="h-4 w-4" />
                        Add Subscription
                    </Button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Calendar Section */}
                    <div className="lg:col-span-2 rounded-2xl bg-card/75 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-base font-semibold text-foreground">
                                {date ? date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : "Select Month"}
                            </h2>
                            <div className="flex gap-1.5">
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <div className="flex justify-center">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                className="rounded-md border-none w-full max-w-full"
                                classNames={{
                                    month: "w-full space-y-4",
                                    table: "w-full border-collapse space-y-1",
                                    head_row: "flex",
                                    row: "flex w-full mt-2",
                                    cell: "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent w-full",
                                    day: "h-24 w-full p-2 font-normal aria-selected:opacity-100 items-start justify-start flex flex-col gap-1 hover:bg-muted/40 rounded-lg transition-colors border border-transparent",
                                    day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                                    day_today: "bg-accent text-accent-foreground font-semibold",
                                }}
                                components={{
                                    DayContent: (props) => {
                                        const daySubs = parsedSubscriptions.filter(sub =>
                                            sub.parsedDate.getDate() === props.date.getDate() &&
                                            sub.parsedDate.getMonth() === props.date.getMonth() &&
                                            sub.parsedDate.getFullYear() === props.date.getFullYear()
                                        );
                                        return (
                                            <div className="w-full h-full flex flex-col items-start gap-1">
                                                <span className="text-xs font-medium">{props.date.getDate()}</span>
                                                <div className="flex flex-col gap-1 w-full">
                                                    {daySubs.map(sub => (
                                                        <div key={sub._id} className="text-[10px] w-full bg-primary/15 text-primary px-1.5 py-0.5 rounded truncate font-medium">
                                                            ${sub.price} {sub.name}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )
                                    }
                                }}
                            />
                        </div>
                    </div>

                    {/* Sidebar: Details & Upcoming */}
                    <div className="space-y-6">
                        {/* Selected Date Details */}
                        <div className="rounded-2xl bg-card/75 p-6">
                            <h3 className="text-base font-semibold text-foreground mb-4">
                                {date ? date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : "Select a date"}
                            </h3>

                            {selectedDateSubs.length > 0 ? (
                                <div className="space-y-3">
                                    {selectedDateSubs.map(sub => (
                                        <div key={sub._id} className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                                            <div>
                                                <p className="font-medium text-sm text-foreground">{sub.name}</p>
                                                <p className="text-xs text-muted-foreground">{sub.category}</p>
                                            </div>
                                            <Badge variant="outline" className="text-primary border-primary/30">
                                                ${sub.price}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground py-4 text-center">
                                    No renewals on this date.
                                </p>
                            )}
                        </div>

                        {/* Upcoming Next */}
                        <div className="rounded-2xl bg-card/75 p-6">
                            <h3 className="text-base font-semibold text-foreground mb-4">Next Upcoming</h3>
                            <div className="space-y-3">
                                {upcomingSubs.map(sub => (
                                    <div key={sub._id} className="flex items-center justify-between border-b border-border/40 pb-3 last:border-0 last:pb-0">
                                        <div className="flex flex-col min-w-0">
                                            <span className="font-medium text-sm text-foreground truncate">{sub.name}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {sub.parsedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                        <span className="font-semibold text-sm tabular-nums text-foreground shrink-0">
                                            ${sub.price}
                                        </span>
                                    </div>
                                ))}
                                {upcomingSubs.length === 0 && (
                                    <p className="text-xs text-muted-foreground text-center py-2">
                                        No upcoming subscriptions found.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
