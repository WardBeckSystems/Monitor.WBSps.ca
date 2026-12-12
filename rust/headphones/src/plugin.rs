// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! Headphones on Cue/HP and every hardware output's M475A plug in /api/headphones, start the watcher
//! that follows them, and tell the hardware grid which buses they listen to.

use serde_json::json;
use wbs_common::state_lock;
use wbs_plugin::{json_reply, services, Plugin, Reply, RouteResult};
use wbs_pyshim as py;

struct Headphones;

impl Plugin for Headphones {
    wbs_plugin::endpoints!();
    fn name(&self) -> &'static str {
        "headphones"
    }
    fn devices(&self) -> Vec<wbs_plugin::Device> {
        crate::devices()
    }
    /// Headphones on Cue/HP and every hardware output's M475A: the watcher that follows them
    fn start(&self) {
        crate::start();
    }
    fn get(&self, path: &str, _query: &str) -> Option<RouteResult> {
        match path {
            // Headphones on Cue/HP: who is connected, the HP knob, the ceiling
            "/api/headphones" => Some(Ok(json_reply(&crate::status()))),
            _ => None,
        }
    }
    fn post(&self, path: &str, body: &str) -> Option<RouteResult> {
        if path == "/api/headphones" {
            // {"level": 0-1, "ceiling_db": -24…0, "follow": bool}; with "sink": that hardware output's
            // own M475A (it may take over a HW OUT link, so it holds the graph lock like /api/hw)
            return Some(wbs_plugin::reply::loads_obj(body).map(|data| {
                let r = {
                    let _g = data.contains_key("sink").then(state_lock);
                    crate::set(&data)
                };
                match r {
                Ok(v) => json_reply(&v),
                Err(e) => Reply::Json(400, py::dumps(&json!({"error": e})).into_bytes()),
                }
            }));
        }
        None
    }
}

impl services::Headphones for Headphones {
    fn feeds_from(&self, bus: &str) -> bool {
        crate::feeds_from(bus)
    }
}

/// Plug the headphones and the M475As into the host.
pub fn plug() {
    wbs_plugin::register(&Headphones);
    wbs_plugin::params::declare(params());
    services::provide_headphones(Box::new(Headphones));
}

/// The Cue/HP M475A's parameters, for the registry (wbs_plugin::params: IS-07, IS-12, the API card, LOGIC). The
/// hardware outputs' own M475As come and go with their sound cards, so they are not declared.
pub fn params() -> Vec<wbs_plugin::params::Param> {
    use wbs_plugin::params::Param;
    const M: &str = "headphones";
    const A: &str = "/api/headphones";
    let buses: Vec<&str> = crate::SOURCES.iter().map(|(b, _)| *b).collect();
    vec![
        Param::number(M, "headphones/level", "M475A CUE/HP · LEVEL", 0.0, 1.0, "", 0.01).read(A, "/level").write(A, r#"{"level": $v}"#),
        Param::number(M, "headphones/ceiling", "M475A CUE/HP · CEILING", crate::CEILING_MIN, crate::CEILING_MAX, "dB", 0.5).read(A, "/ceiling_db").write(A, r#"{"ceiling_db": $v}"#),
        Param::options(M, "headphones/input", "M475A CUE/HP · INPUT", &buses).read(A, "/source").write(A, r#"{"source": $v}"#),
        Param::boolean(M, "headphones/follow", "M475A CUE/HP · FOLLOW").read(A, "/follow").write(A, r#"{"follow": $v}"#),
        Param::boolean(M, "headphones/mute", "M475A CUE/HP · MUTE").read(A, "/mute").write(A, r#"{"mute": $v}"#),
        Param::boolean(M, "headphones/mono", "M475A CUE/HP · MONO").read(A, "/mono").write(A, r#"{"mono": $v}"#),
        Param::boolean(M, "headphones/dim", "M475A CUE/HP · DIM").read(A, "/dim").write(A, r#"{"dim": $v}"#),
        Param::boolean(M, "headphones/soft_start", "MONITOR OVERLOAD PROTECTION").read(A, "/soft_start").write(A, r#"{"soft_start": $v}"#),
    ]
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_parameter_reads_a_value_and_its_body_parses() {
        let st = crate::status();
        for p in super::params() {
            let (_, ptr) = p.get.as_ref().unwrap();
            assert!(st.pointer(ptr).is_some(), "{} reads nothing at {ptr}", p.path);
            let probe = match &p.kind {
                wbs_plugin::params::Kind::Enum(o) => serde_json::json!(o[0]),
                _ => serde_json::json!(0),
            };
            p.body(&probe).unwrap_or_else(|e| panic!("{e}"));
        }
    }
}
