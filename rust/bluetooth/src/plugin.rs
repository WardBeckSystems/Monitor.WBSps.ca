// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! Bluetooth plugs in /api/bluetooth and starts its BlueZ client.

use wbs_plugin::reply::loads_obj;
use wbs_plugin::{json_reply, Plugin, RouteResult};

struct Bluetooth;

impl Plugin for Bluetooth {
    wbs_plugin::endpoints!();
    fn name(&self) -> &'static str {
        "bluetooth"
    }
    fn devices(&self) -> Vec<wbs_plugin::Device> {
        crate::devices()
    }
    fn start(&self) {
        crate::start();
    }
    fn get(&self, path: &str, _query: &str) -> Option<RouteResult> {
        (path == "/api/bluetooth").then(|| Ok(json_reply(&crate::status())))
    }
    fn post(&self, path: &str, body: &str) -> Option<RouteResult> {
        (path == "/api/bluetooth").then(|| Ok(json_reply(&crate::control(&loads_obj(body)?)?)))
    }
}

/// Plug Bluetooth into the host.
pub fn plug() {
    wbs_plugin::register(&Bluetooth);
}
