"use client"

import { Card } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const registrationData = [
  { name: "Week 1", instellingen: 8, docenten: 15 },
  { name: "Week 2", instellingen: 12, docenten: 28 },
  { name: "Week 3", instellingen: 18, docenten: 45 },
  { name: "Week 4", instellingen: 25, docenten: 67 },
  { name: "Week 5", instellingen: 35, docenten: 98 },
  { name: "Week 6", instellingen: 42, docenten: 156 },
]

const categoryData = [
  { name: "Musea", value: 18, color: "#f97316" },
  { name: "Theater", value: 8, color: "#ec4899" },
  { name: "Muziek", value: 6, color: "#8b5cf6" },
  { name: "Dans", value: 4, color: "#3b82f6" },
  { name: "Film", value: 3, color: "#10b981" },
  { name: "Overig", value: 3, color: "#f59e0b" },
]

const collegeData = [
  { name: "MBO College West", klassen: 28 },
  { name: "MBO College Centrum", klassen: 24 },
  { name: "MBO College Zuid", klassen: 22 },
  { name: "MBO College Noord", klassen: 20 },
  { name: "Mediacollege", klassen: 18 },
  { name: "MBO College Zuidoost", klassen: 16 },
  { name: "Overige", klassen: 75 },
]

export function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Registration Trend */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Aanmeldingen per Week</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={registrationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="instellingen" stroke="#f97316" strokeWidth={2} name="Instellingen" />
              <Line type="monotone" dataKey="docenten" stroke="#8b5cf6" strokeWidth={2} name="Docenten" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Category Distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Instellingen per Categorie</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* College Distribution */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Aangemelde Klassen per College</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={collegeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="klassen" fill="#f97316" name="Aantal Klassen" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}
