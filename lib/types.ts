export interface CalendarEvent {
  id: string
  summary: string
  description?: string
  start: {
    dateTime?: string
    date?: string
  }
  end: {
    dateTime?: string
    date?: string
  }
  location?: string
  colorId?: string
}

export interface GoogleTask {
  id: string
  title: string
  status: "needsAction" | "completed"
  due?: string
  notes?: string
}

export interface GoogleTaskList {
  id: string
  title: string
}

export interface GooglePhoto {
  id: string
  baseUrl: string
  filename: string
  mimeType: string
  mediaMetadata: {
    creationTime: string
    width: string
    height: string
  }
}

export interface WeatherData {
  temperature: number
  condition: string
  icon: string
  location: string
  high: number
  low: number
}
