# WebSocket Communication Protocol 

## 1. Overview

The Bearcat Study Room Portal will use WebSockets to provide 
real time communication between the client and server. This
will allow students to see changes in study room availability
without having to manually refresh the page.

When a student creates, updates, or cancels a reservation, 
the server will be able to notify connected clients of changes
in room availability. This will help keep reservation information
up to date and reduce the chances of students trying to reserve
rooms that are no longer available.

This document outlines the planned WebSocket communication 
protocol, including how connections are established, how messages
are formatted and exchanged, and how errors and disconnections 
will be handeled. 

## 2. WebSocket Connection

The client will establish a WebSocket connection with the server
using the `/ws` endpoint. This connection will allow the server
to send updates to the client while the student is using the 
portal.

The server will use a connection manager to keep track of active
WebSocket connections. Each connection is intended to have a 
unique connection ID. When a client disconnects, the server will 
remove that connection.

The WebSocket endpoint has been added to the API, but connection
management and disconnection handling are still being developed.

## 3. Message Format

The client and server will exchange WebSocket messages using 
JSON (JavaScript Object Notation). This format organizes 
information into fields so that both the client and server can
understand what is being sent.

Each message should identify what type of update is being sent 
and include any information needed for that update. For example,
a room availability update could include the room ID and the time.

The server currently include code to recieve WebSocket messages and
read them as JSON. The specific message types and required 
information have not yet been finalized. 

## 4. Message Types

The main purpose of WebSocket messages in the Bearcat Study Room 
Portal will be to notify clients when study room availability changes.

When a reservation is created, updated, or canceled, the server should 
send an availability update to connected clients. This will allow the 
website to display the most current room availability without requiring
students to refresh the page.

The proposed message type for these updates is `availability_updated`.
Each message should include the update availability information for the 
affected rooms and reservation times.

The exact structure of these messages will need to be finalized as the 
WebSocket functionality is developed.

## 5. Communication Flow 

When a student creates, updates, or cancels a reservation, the request
will be handeled through the exisiting REST API. Once the reservation 
has been processed, the server should notify connected WebSocket clients
that room availability may have changed.

The server will then send an updated availability message to connected 
clients. The clients can use this information to update the rooms and 
reservation times displayed on the website. 

### Example WebSocket Message 

The following is a proposed example of a message the server could send
when room availability changes:

```json
{
    "type": "availability_updated",
    "room_id": 501,
    "start_datetime": "2026-11-15T14:00:00",
    "end_datetime": "2026-11-15T15:00:00",
    "available": false // string?
}
```

In this example, the message indicates that Room 201 is no longer 
available from 2:00PM to 3:00PM on November 15, 2026. The client 
could use this information to update the room's availability on 
the website.

This message format is only a proposal and will need to be reviewed
by the team before implemtation. 

## 6. Error Handling and Implementation Status

The server should handle invalid messages and disconnected clients
without affecting other active connections. If a message cannot be
read as valid JSON, it should be ignored rather than processed.

If a client disconnects, the server should remove that connection from
the connection manager. Clients should also be able to reconnect if 
their connection is lost.

The current API includes the `/ws` endpoint and the basic structure for 
recieving WebSocket messages. However, connection management, event 
processing, and broadcasting availability updates are still being developed.



The message types and formats outlines in this document are proposed and
may be update as development continues. 